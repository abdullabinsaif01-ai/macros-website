import Fuse from 'fuse.js';
import type { Food } from '../types';

export function normalizeArabic(value:string):string {
  const digits='٠١٢٣٤٥٦٧٨٩';
  return value.normalize('NFKC')
    .replace(/[\u064B-\u065F\u0670\u0640]/g,'')
    .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
    .replace(/[٠-٩]/g,d=>String(digits.indexOf(d)))
    .toLowerCase().trim();
}
export type IndexedFood=Food & {_search:string};
export function buildFoodIndex(items:Food[]):Fuse<IndexedFood>{
 const normalized=items.map(food=>({...food,_search:[food.name_en,food.name_ar,...food.aliases,food.brand||''].map(normalizeArabic).join(' ')}));
 return new Fuse(normalized,{keys:[{name:'_search',weight:1}],threshold:.38,ignoreLocation:true});
}
export function searchFoods(items:Food[],query:string):Food[] {
 const q=normalizeArabic(query);
 if(!q)return items.slice(0,20);
 return buildFoodIndex(items).search(q).slice(0,30).map(x=>x.item);
}