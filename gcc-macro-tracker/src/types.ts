export type FoodSource = 'usda' | 'openfoodfacts' | 'official' | 'estimated';
export type MealKey = 'breakfast' | 'lunch' | 'dinner' | 'snacks';
export interface Serving { label_en: string; label_ar: string; grams: number; is_default: boolean }
export interface Food {
  id: string; name_en: string; name_ar: string; name_ar_missing?: boolean; aliases: string[];
  category: string; brand: string | null; servings: Serving[];
  per100g: { calories: number; protein: number; carbs: number; fat: number; fiber: number; sugar: number; sodium: number };
  barcode: string | null; countries: string[]; source: FoodSource; source_ref: string | null; verified: boolean; last_updated: string; energy_check_exempt?: string;
}
export interface DiaryEntry { id: string; date: string; meal: MealKey; foodId: string; foodName: string; grams: number; nutrients: Food['per100g'] }
export interface Targets { calories: number; protein: number; carbs: number; fat: number; fiber: number; water: number }
export interface Profile { age: number; sex: 'male' | 'female'; weightKg: number; heightCm: number; activity: 'sedentary'|'light'|'moderate'|'active'|'very active'; goal: 'lose'|'maintain'|'gain' }
export interface WeightEntry { date: string; weightKg: number; waistCm?: number; bodyFat?: number }
export interface ExerciseEntry { id: string; date: string; name: string; minutes: number; calories: number }
export interface DayRecord { date: string; waterMl: number; entries: DiaryEntry[]; exercises: ExerciseEntry[] }