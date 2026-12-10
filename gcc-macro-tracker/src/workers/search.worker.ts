/// <reference lib="webworker" />
import Fuse from 'fuse.js';
import type { Food } from '../types';
import { normalizeArabic } from '../lib/search';
type RequestMessage={type:'index';foods:Food[]}|{type:'search';query:string};
let index:Fuse<Food>|null=null;
self.onmessage=(event:MessageEvent<RequestMessage>)=>{
 const message=event.data;
 if(message.type==='index'){index=new Fuse(message.foods,{keys:['name_en','name_ar','aliases','brand'],threshold:.38,ignoreLocation:true});self.postMessage({type:'ready'});return;}
 const query=normalizeArabic(message.query);
 self.postMessage({type:'results',items:index?.search(query).slice(0,30).map(x=>x.item)||[]});
};
export {};