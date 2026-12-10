import { openDB } from 'idb';
import type { DBSchema } from 'idb';
import type { DayRecord, Food, Profile, Targets, WeightEntry } from '../types';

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
export const dbPromise = openDB<TrackerDB>(DB_NAME, DB_VERSION, {
  upgrade(db, oldVersion) {
    db.createObjectStore('days', { keyPath: 'date' });
    db.createObjectStore('profile');
    db.createObjectStore('targets');
    db.createObjectStore('weights', { keyPath: 'date' });
    db.createObjectStore('favorites');
    if(oldVersion<2)db.createObjectStore('customFoods',{keyPath:'id'});
  }
});
export async function getDay(date:string):Promise<DayRecord>{const db=await dbPromise;return (await db.get('days',date))||{date,waterMl:0,entries:[],exercises:[]};}
export async function saveDay(day:DayRecord){const db=await dbPromise;await db.put('days',day);}
export async function getTargets():Promise<Targets>{const db=await dbPromise;return (await db.get('targets','current'))||{calories:2200,protein:160,carbs:220,fat:70,fiber:30,water:2500};}
export async function saveTargets(v:Targets){const db=await dbPromise;await db.put('targets',v,'current');}
export async function getProfile():Promise<Profile>{const db=await dbPromise;return (await db.get('profile','current'))||{age:30,sex:'male',weightKg:80,heightCm:175,activity:'moderate',goal:'maintain'};}
export async function saveProfile(v:Profile){const db=await dbPromise;await db.put('profile',v,'current');}
export async function getWeights():Promise<WeightEntry[]>{const db=await dbPromise;return (await db.getAll('weights')).sort((a,b)=>a.date.localeCompare(b.date));}
export async function saveWeight(v:WeightEntry){const db=await dbPromise;await db.put('weights',v);}
export async function getAllDays():Promise<DayRecord[]>{const db=await dbPromise;return db.getAll('days');}
export async function exportAll(){const db=await dbPromise;return {schemaVersion:DB_VERSION,exportedAt:new Date().toISOString(),days:await db.getAll('days'),targets:await getTargets(),profile:await getProfile(),weights:await getWeights(),favorites:JSON.parse(localStorage.getItem('gcc-favorites')||'[]'),recentFoods:JSON.parse(localStorage.getItem('gcc-recents')||'[]'),customFoods:await db.getAll('customFoods')};}
export async function importAll(data:unknown){
 const {z}=await import('zod');
 const schema=z.object({schemaVersion:z.number().int().positive(),days:z.array(z.object({date:z.string(),waterMl:z.number(),entries:z.array(z.any()),exercises:z.array(z.any())})),targets:z.object({calories:z.number(),protein:z.number(),carbs:z.number(),fat:z.number(),fiber:z.number(),water:z.number()}),profile:z.object({age:z.number(),sex:z.enum(['male','female']),weightKg:z.number(),heightCm:z.number(),activity:z.enum(['sedentary','light','moderate','active','very active']),goal:z.enum(['lose','maintain','gain'])}),weights:z.array(z.object({date:z.string(),weightKg:z.number()})),favorites:z.array(z.string()).optional(),recentFoods:z.array(z.string()).optional(),customFoods:z.array(z.any()).optional()});
 const parsed=schema.parse(data);if(parsed.schemaVersion!==DB_VERSION)throw new Error('Unsupported backup version');
 const db=await dbPromise;const tx=db.transaction(['days','targets','profile','weights','favorites','customFoods'],'readwrite');
 for(const v of parsed.days)await tx.objectStore('days').put(v);
 await tx.objectStore('targets').put(parsed.targets,'current');await tx.objectStore('profile').put(parsed.profile,'current');
 for(const v of parsed.weights)await tx.objectStore('weights').put(v);
 for(const v of parsed.favorites||[])await tx.objectStore('favorites').put(v,v);
 localStorage.setItem('gcc-favorites',JSON.stringify(parsed.favorites||[]));localStorage.setItem('gcc-recents',JSON.stringify(parsed.recentFoods||[]));
 for(const v of parsed.customFoods||[])await tx.objectStore('customFoods').put(v);
 await tx.done;
}
export async function deleteAll(){const db=await dbPromise;const tx=db.transaction(['days','targets','profile','weights','favorites','customFoods'],'readwrite');for(const n of ['days','targets','profile','weights','favorites','customFoods'] as const)await tx.objectStore(n).clear();await tx.done;localStorage.removeItem('gcc-favorites');localStorage.removeItem('gcc-recents');}
export async function getCustomFoods():Promise<Food[]>{const db=await dbPromise;return db.getAll('customFoods');}
export async function saveCustomFood(food:Food){const db=await dbPromise;await db.put('customFoods',food);}
