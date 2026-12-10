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
export function searchFoods(items:Food[],query:string):Food[] {
  const q=normalizeArabic(query);
  if(!q)return items.slice(0,20);
  const indexed=items.map(food=>({...food,_search:[food.name_en,food.name_ar,...food.aliases,food.brand||''].map(normalizeArabic).join(' ')}));
  const fuse=new Fuse(indexed,{keys:[{name:'name_en',weight:.3},{name:'name_ar',weight:.25},{name:'aliases',weight:.2},{name:'brand',weight:.1},{name:'_search',weight:.15}],threshold:.38,ignoreLocation:true});
  return fuse.search(q).slice(0,30).map(x=>x.item);
}