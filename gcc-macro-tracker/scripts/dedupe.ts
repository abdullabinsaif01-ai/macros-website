import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Food } from '../src/types';
const folder='data/imported';const files=(await readdir(folder)).filter(f=>f.endsWith('.json')&&f!=='deduped.json');
const rank={usda:5,official:4,openfoodfacts:3,estimated:1};
const map=new Map<string,Food>();
for(const file of files){const rows=JSON.parse(await readFile(join(folder,file),'utf8')) as Food[];for(const item of rows){const key=item.barcode||`${item.name_en.toLowerCase().replace(/[^a-z0-9]+/g,'')}-${(item.brand||'').toLowerCase()}`;const old=map.get(key);if(!old||(rank[item.source]||0)>(rank[old.source]||0))map.set(key,item);}}
const result=[...map.values()];await writeFile(join(folder,'deduped.json'),JSON.stringify(result,null,2));console.log(`Deduplicated ${result.length} imported foods.`);