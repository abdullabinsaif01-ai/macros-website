/// <reference lib="webworker" />
import type { Food } from '../types';
import { buildFoodIndex, normalizeArabic, type IndexedFood } from '../lib/search';
type RequestMessage={type:'index';foods:Food[]}|{type:'search';query:string};
let index:ReturnType<typeof buildFoodIndex>|null=null;
const workerScope=self as unknown as DedicatedWorkerGlobalScope;
workerScope.onmessage=(event:MessageEvent<RequestMessage>)=>{
 const message=event.data;
 if(message.type==='index'){index=buildFoodIndex(message.foods);workerScope.postMessage({type:'ready'});return;}
 const query=normalizeArabic(message.query);
 const items:Food[]=index?.search(query).slice(0,30).map(x=>{const {_search,...food}=x.item as IndexedFood;return food;})||[];
 workerScope.postMessage({type:'results',items});
};
export {};