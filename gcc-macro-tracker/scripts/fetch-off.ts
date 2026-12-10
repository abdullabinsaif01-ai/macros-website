import { mkdir, writeFile } from 'node:fs/promises';
import { foods } from '../src/data/foods';
import type { Food } from '../src/types';

const countries=['bahrain','saudi-arabia','united-arab-emirates','kuwait','qatar','oman'];
const iso:Record<string,string>={bahrain:'BH','saudi-arabia':'SA','united-arab-emirates':'AE',kuwait:'KW',qatar:'QA',oman:'OM'};
const fields='code,product_name,product_name_en,product_name_ar,brands,categories_tags,countries_tags,nutriments,quantity';
const normalizeBrand=(s:string)=>s.replace(/al marai/i,'Almarai').replace(/al-safi/i,'Al Safi Danone').trim();
const output:Food[]=[];
for(const country of countries){
 const url=new URL('https://world.openfoodfacts.org/cgi/search.pl');
 url.searchParams.set('action','process');url.searchParams.set('json','1');url.searchParams.set('page_size','100');url.searchParams.set('page','1');
 url.searchParams.set('tagtype_0','countries');url.searchParams.set('tag_contains_0','contains');url.searchParams.set('tag_0',`en:${country}`);url.searchParams.set('fields',fields);
 const response=await fetch(url,{headers:{'User-Agent':'GCCMacroTracker/1.0 (food data import; contact: repository maintainers)'}});
 if(!response.ok){console.warn(`OFF request failed for ${country}: ${response.status}`);continue;}
 const payload=await response.json() as {products?:Array<Record<string,any>>};
 for(const p of payload.products||[]){
  const n=p.nutriments||{};const kcal=Number(n['energy-kcal_100g']??(Number(n.energy_100g)/4.184));
  const protein=Number(n.proteins_100g),carbs=Number(n.carbohydrates_100g),fat=Number(n.fat_100g);
  if(!p.product_name||!p.code||![kcal,protein,carbs,fat].every(Number.isFinite)||kcal<=0)continue;
  const expected=4*protein+4*carbs+9*fat-2*Number(n.fiber_100g||0);
  if(Math.abs(expected-kcal)/Math.max(1,kcal)>.25)continue;
  const name=String(p.product_name_en||p.product_name).trim();const brand=normalizeBrand(String(p.brands||'').split(',')[0]||'');
  const slug=(name+'-'+brand+'-'+p.code).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90);
  output.push({id:`off-${slug}`,name_en:name,name_ar:String(p.product_name_ar||''),name_ar_missing:!p.product_name_ar,aliases:[],category:String(p.categories_tags?.[0]||'Packaged foods').replace(/^en:/,''),brand:brand||null,servings:[{label_en:'100 g',label_ar:'١٠٠ غ',grams:100,is_default:true}],per100g:{calories:kcal,protein,carbs,fat,fiber:Number(n.fiber_100g||0),sugar:Number(n.sugars_100g||0),sodium:Number(n.sodium_100g||0)*1000},barcode:String(p.code),countries:[iso[country]],source:'openfoodfacts',source_ref:`https://world.openfoodfacts.org/product/${p.code}`,verified:false,last_updated:new Date().toISOString().slice(0,10)});
 }
}
const seen=new Set<string>();const merged=[...foods,...output.filter(f=>!seen.has(f.barcode||'')&&(seen.add(f.barcode||''),true))];
await mkdir('data/imported',{recursive:true});await writeFile('data/imported/openfoodfacts.json',JSON.stringify(output,null,2));
console.log(`Imported ${output.length} GCC OFF products. Seed + import total: ${merged.length}. Review/dedupe before shipping.`);