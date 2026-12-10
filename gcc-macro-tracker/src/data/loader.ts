import type { Food } from '../types';

interface FoodIndex { version:string; count:number; categories:string[] }
export async function loadFoodChunks():Promise<Food[]> {
  try {
    const root=import.meta.env.BASE_URL+'data/';
    const response=await fetch(root+'index.json');
    if(!response.ok)return [];
    const index=await response.json() as FoodIndex;
    const chunks=await Promise.all(index.categories.map(async category=>{
      const result=await fetch(root+category+'.json');
      if(!result.ok)return [] as Food[];
      return await result.json() as Food[];
    }));
    return chunks.flat();
  } catch { return []; }
}
