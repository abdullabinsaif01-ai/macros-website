import { foods } from '../src/data/foods';
import { readFile } from 'node:fs/promises';
import type { Food } from '../src/types';
const imported:Food[]=[];try{imported.push(...JSON.parse(await readFile('data/imported/deduped.json','utf8')) as Food[]);}catch{/* no external import yet */}
const allFoods=[...foods,...imported];
const ids=new Set<string>();let failures=0,warnings=0;
const fail=(message:string)=>{console.error('FAIL',message);failures++;};
for(const food of allFoods){
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(food.id))fail(`Invalid id: ${food.id}`);
 if(ids.has(food.id))fail(`Duplicate id: ${food.id}`);ids.add(food.id);
 if(!food.name_en.trim())fail(`Missing English name: ${food.id}`);
 if(!food.name_ar.trim()&&!food.name_ar_missing)fail(`Missing Arabic name: ${food.id}`);
 if(!food.servings.length||food.servings.filter(s=>s.is_default).length!==1)fail(`Exactly one default serving required: ${food.id}`);
 for(const serving of food.servings)if(serving.grams<=0)fail(`Invalid serving grams: ${food.id}`);
 const n=food.per100g;
 if(Object.values(n).some(v=>!Number.isFinite(v)||v<0))fail(`Negative or invalid nutrient: ${food.id}`);
 if(n.calories>900)fail(`Calories exceed 900 kcal/100g: ${food.id}`);
 if(n.protein+n.carbs+n.fat>100)fail(`Macros exceed 100g/100g: ${food.id}`);
 if(!food.energy_check_exempt){
  const expected=4*n.protein+4*n.carbs+9*n.fat-2*n.fiber;
  const diff=Math.abs(expected-n.calories)/Math.max(1,n.calories);
  if(diff>.25)fail(`Atwater difference >25% (${Math.round(diff*100)}%): ${food.id}`);
  else if(diff>.10){console.warn('WARN Atwater difference >10%',food.id);warnings++;}
 }
 if(food.barcode!==null&&!/^\d{8,14}$/.test(food.barcode))fail(`Invalid barcode: ${food.id}`);
 if(food.source==='estimated'&&food.verified)fail(`Estimated record cannot be verified: ${food.id}`);
}
console.log(`Validated ${allFoods.length} foods · ${warnings} energy warnings · ${failures} failures`);
if(failures)process.exit(1);