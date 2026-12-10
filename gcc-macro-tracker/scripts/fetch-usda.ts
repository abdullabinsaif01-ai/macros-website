import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Food } from '../src/types';

const dir=process.env.USDA_CSV_DIR;
if(!dir){console.error('Set USDA_CSV_DIR to an extracted USDA FoodData Central bulk CSV directory (Foundation + SR Legacy).');process.exit(1);}
const parse=(line:string)=>{const out:string[]=[];let field='',quoted=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'&&line[i+1]==='"'&&quoted){field+='"';i++;}else if(c==='"')quoted=!quoted;else if(c===','&&!quoted){out.push(field);field='';}else field+=c;}out.push(field);return out;};
const readCsv=async(name:string)=>{const text=await readFile(join(dir,name),'utf8');const [head,...lines]=text.trim().split(/\r?\n/);const keys=parse(head);return lines.map(line=>Object.fromEntries(parse(line).map((v,i)=>[keys[i],v])));};
const [foodRows,nutrientRows,nutrientDefs]=await Promise.all([readCsv('food.csv'),readCsv('food_nutrient.csv'),readCsv('nutrient.csv')]);
const ids:Record<string,string>={'1008':'calories','1003':'protein','1005':'carbs','1004':'fat','1079':'fiber','2000':'sugar','1093':'sodium'};
const defById=new Map(nutrientDefs.map(n=>[n.id,n.name]));const byFood=new Map<string,Record<string,number>>();
for(const row of nutrientRows){const key=ids[String(row.nutrient_id)];if(!key)continue;const values=byFood.get(String(row.fdc_id))||{};values[key]=Number(row.amount)||0;byFood.set(String(row.fdc_id),values);}
const output:Food[]=[];
for(const row of foodRows){if(!['Foundation','SR Legacy'].includes(String(row.data_type)))continue;const n=byFood.get(String(row.fdc_id));if(!n||!['calories','protein','carbs','fat'].every(k=>Number.isFinite(n[k])))continue;const expected=4*n.protein+4*n.carbs+9*n.fat-2*(n.fiber||0);if(Math.abs(expected-n.calories)/Math.max(1,n.calories)>.25)continue;
 const name=String(row.description||'').trim();if(!name)continue;
 output.push({id:`usda-${row.fdc_id}`,name_en:name,name_ar:'',name_ar_missing:true,aliases:[],category:'USDA staples',brand:null,servings:[{label_en:'100 g',label_ar:'١٠٠ غ',grams:100,is_default:true}],per100g:{calories:n.calories,protein:n.protein,carbs:n.carbs,fat:n.fat,fiber:n.fiber||0,sugar:n.sugar||0,sodium:n.sodium||0},barcode:null,countries:['BH','SA','AE','KW','QA','OM'],source:'usda',source_ref:`https://fdc.nal.usda.gov/food-details/${row.fdc_id}/nutrients`,verified:true,last_updated:new Date().toISOString().slice(0,10)});
}
await mkdir('data/imported',{recursive:true});await writeFile('data/imported/usda.json',JSON.stringify(output,null,2));console.log(`Imported ${output.length} USDA Foundation/SR Legacy foods. Nutrient definitions checked: ${defById.size}.`);