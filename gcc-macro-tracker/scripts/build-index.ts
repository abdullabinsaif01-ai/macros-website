import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { foods } from '../src/data/foods';
import type { Food } from '../src/types';
const imported:Food[]=[];
try {
 const deduped=JSON.parse(await readFile('data/imported/deduped.json','utf8')) as Food[];
 imported.push(...deduped);
} catch {
 for(const name of ['openfoodfacts.json','usda.json','manual.json']) {
  try { const rows=JSON.parse(await readFile(`data/imported/${name}`,'utf8')) as Food[]; imported.push(...rows); } catch {/* optional import file */}
 }
}
const byId=new Map<string,Food>();for(const item of [...foods,...imported])byId.set(item.id,item);
const all=[...byId.values()];const groups=new Map<string,Food[]>();
for(const food of all){const key=food.category.toLowerCase().replace(/[^a-z0-9]+/g,'-');groups.set(key,[...(groups.get(key)||[]),food]);}
await mkdir('public/data',{recursive:true});for(const [category,items] of groups)await writeFile(`public/data/${category}.json`,JSON.stringify(items));
const letters=new Map<string,string[]>();for(const food of all){const key=food.name_en[0].toLowerCase();letters.set(key,[...(letters.get(key)||[]),food.id]);}
await writeFile('public/data/index.json',JSON.stringify({version:new Date().toISOString().slice(0,10),count:all.length,categories:[...groups.keys()],letters:Object.fromEntries(letters)}));
console.log(`Built ${groups.size} category chunks for ${all.length} foods.`);
