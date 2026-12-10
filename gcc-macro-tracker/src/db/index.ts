import { openDB } from 'idb';
import type { DBSchema } from 'idb';
import type { DayRecord, Food, Profile, Targets, WeightEntry } from '../types';
import { supabase } from '../lib/supabase';

interface TrackerDB extends DBSchema {
  days: { key: string; value: DayRecord };
  profile: { key: string; value: Profile };
  targets: { key: string; value: Targets };
  weights: { key: string; value: WeightEntry };
  favorites: { key: string; value: string };
  customFoods: { key: string; value: Food };
}
const DB_NAME = 'gcc-macro-tracker';
const DB_VERSION = 2;
const OWNER_KEY = 'gcc-tracker-owner';
export const dbPromise = openDB<TrackerDB>(DB_NAME, DB_VERSION, {
  upgrade(db, oldVersion) {
    if (!db.objectStoreNames.contains('days')) db.createObjectStore('days', { keyPath: 'date' });
    if (!db.objectStoreNames.contains('profile')) db.createObjectStore('profile');
    if (!db.objectStoreNames.contains('targets')) db.createObjectStore('targets');
    if (!db.objectStoreNames.contains('weights')) db.createObjectStore('weights', { keyPath: 'date' });
    if (!db.objectStoreNames.contains('favorites')) db.createObjectStore('favorites');
    if (oldVersion < 2 && !db.objectStoreNames.contains('customFoods')) db.createObjectStore('customFoods', { keyPath: 'id' });
  }
});
const emptyBackup = () => ({
  schemaVersion: DB_VERSION,
  exportedAt: new Date().toISOString(),
  days: [] as DayRecord[],
  targets: { calories: 2200, protein: 160, carbs: 220, fat: 70, fiber: 30, water: 2500 },
  profile: { age: 30, sex: 'male' as const, weightKg: 80, heightCm: 175, activity: 'moderate' as const, goal: 'maintain' as const },
  weights: [] as WeightEntry[],
  favorites: [] as string[],
  recentFoods: [] as string[],
  customFoods: [] as Food[]
});
async function localSnapshot() {
  const db = await dbPromise;
  return {
    schemaVersion: DB_VERSION,
    exportedAt: new Date().toISOString(),
    days: await db.getAll('days'),
    targets: await getTargets(),
    profile: await getProfile(),
    weights: await getWeights(),
    favorites: JSON.parse(localStorage.getItem('gcc-favorites') || '[]') as string[],
    recentFoods: JSON.parse(localStorage.getItem('gcc-recents') || '[]') as string[],
    customFoods: await db.getAll('customFoods')
  };
}
let cloudWriteQueue: Promise<void> = Promise.resolve();
async function persistCloudNow() {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) return;
  const payload = await localSnapshot();
  const { error } = await supabase.from('macro_tracker_data').upsert(
    { user_id: user.id, payload, updated_at: new Date().toISOString() },
    { onConflict: 'user_id' }
  );
  if (error) throw error;
  localStorage.setItem(OWNER_KEY, user.id);
}
function persistCloud() {
  cloudWriteQueue = cloudWriteQueue.then(persistCloudNow).catch(error => {
    console.error('MACROS tracker cloud sync:', error);
  });
  return cloudWriteQueue;
}
async function restoreLocal(data: any) {
  const { z } = await import('zod');
  const schema = z.object({
    schemaVersion: z.number().int().positive(),
    days: z.array(z.object({ date: z.string(), waterMl: z.number(), entries: z.array(z.any()), exercises: z.array(z.any()) })),
    targets: z.object({ calories: z.number(), protein: z.number(), carbs: z.number(), fat: z.number(), fiber: z.number(), water: z.number() }),
    profile: z.object({ age: z.number(), sex: z.enum(['male', 'female']), weightKg: z.number(), heightCm: z.number(), activity: z.enum(['sedentary', 'light', 'moderate', 'active', 'very active']), goal: z.enum(['lose', 'maintain', 'gain']) }),
    weights: z.array(z.object({ date: z.string(), weightKg: z.number() })),
    favorites: z.array(z.string()).optional(),
    recentFoods: z.array(z.string()).optional(),
    customFoods: z.array(z.any()).optional()
  });
  const parsed = schema.parse(data);
  if (parsed.schemaVersion !== DB_VERSION) throw new Error('Unsupported tracker backup version');
  const db = await dbPromise;
  const tx = db.transaction(['days', 'targets', 'profile', 'weights', 'favorites', 'customFoods'], 'readwrite');
  for (const v of parsed.days) await tx.objectStore('days').put(v);
  await tx.objectStore('targets').put(parsed.targets, 'current');
  await tx.objectStore('profile').put(parsed.profile, 'current');
  for (const v of parsed.weights) await tx.objectStore('weights').put(v);
  for (const v of parsed.favorites || []) await tx.objectStore('favorites').put(v, v);
  localStorage.setItem('gcc-favorites', JSON.stringify(parsed.favorites || []));
  localStorage.setItem('gcc-recents', JSON.stringify(parsed.recentFoods || []));
  for (const v of parsed.customFoods || []) await tx.objectStore('customFoods').put(v);
  await tx.done;
}
async function clearLocalOnly() {
  const db = await dbPromise;
  const tx = db.transaction(['days', 'targets', 'profile', 'weights', 'favorites', 'customFoods'], 'readwrite');
  for (const n of ['days', 'targets', 'profile', 'weights', 'favorites', 'customFoods'] as const) await tx.objectStore(n).clear();
  await tx.done;
  localStorage.removeItem('gcc-favorites');
  localStorage.removeItem('gcc-recents');
}
export async function syncFromCloud() {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error('Please sign in to MACROS to use your nutrition tracker.');
  const { data, error } = await supabase.from('macro_tracker_data').select('payload').eq('user_id', user.id).maybeSingle();
  if (error) throw error;
  const owner = localStorage.getItem(OWNER_KEY);
  if (data?.payload) {
    await clearLocalOnly();
    await restoreLocal(data.payload);
  } else {
    if (owner && owner !== user.id) await clearLocalOnly();
    await persistCloudNow();
  }
  localStorage.setItem(OWNER_KEY, user.id);
}
export async function getDay(date: string): Promise<DayRecord> {
  const db = await dbPromise;
  return (await db.get('days', date)) || { date, waterMl: 0, entries: [], exercises: [] };
}
export async function saveDay(day: DayRecord) {
  const db = await dbPromise; await db.put('days', day); await persistCloud();
}
export async function getTargets(): Promise<Targets> {
  const db = await dbPromise;
  return (await db.get('targets', 'current')) || emptyBackup().targets;
}
export async function saveTargets(v: Targets) {
  const db = await dbPromise; await db.put('targets', v, 'current'); await persistCloud();
}
export async function getProfile(): Promise<Profile> {
  const db = await dbPromise;
  return (await db.get('profile', 'current')) || emptyBackup().profile;
}
export async function saveProfile(v: Profile) {
  const db = await dbPromise; await db.put('profile', v, 'current'); await persistCloud();
}
export async function getWeights(): Promise<WeightEntry[]> {
  const db = await dbPromise; return (await db.getAll('weights')).sort((a, b) => a.date.localeCompare(b.date));
}
export async function saveWeight(v: WeightEntry) {
  const db = await dbPromise; await db.put('weights', v); await persistCloud();
}
export async function getAllDays(): Promise<DayRecord[]> { const db = await dbPromise; return db.getAll('days'); }
export async function exportAll() { return localSnapshot(); }
export async function importAll(data: unknown) { await restoreLocal(data); await persistCloud(); }
export async function deleteAll() {
  await clearLocalOnly();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const { error } = await supabase.from('macro_tracker_data').upsert({ user_id: user.id, payload: emptyBackup(), updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    if (error) throw error;
  }
}
export async function getCustomFoods(): Promise<Food[]> { const db = await dbPromise; return db.getAll('customFoods'); }
export async function saveCustomFood(food: Food) {
  const db = await dbPromise; await db.put('customFoods', food); await persistCloud();
}
