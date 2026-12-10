import { create } from 'zustand';
import type { DayRecord, DiaryEntry, ExerciseEntry, Targets, WeightEntry } from '../types';
import * as database from '../db';

interface State { date:string; day:DayRecord; targets:Targets; weights:WeightEntry[]; ready:boolean;
 setDate:(date:string)=>Promise<void>; addEntry:(entry:DiaryEntry)=>Promise<void>; removeEntry:(id:string)=>Promise<void>;
 setWater:(ml:number)=>Promise<void>; addExercise:(exercise:ExerciseEntry)=>Promise<void>; removeExercise:(id:string)=>Promise<void>; setTargets:(v:Targets)=>Promise<void>; addWeight:(v:WeightEntry)=>Promise<void>; refresh:()=>Promise<void>;
}
const localDate=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
export const useTracker=create<State>((set,get)=>({
 date:localDate(),day:{date:localDate(),waterMl:0,entries:[],exercises:[]},targets:{calories:2200,protein:160,carbs:220,fat:70,fiber:30,water:2500},weights:[],ready:false,
 refresh:async()=>{const [day,targets,weights]=await Promise.all([database.getDay(get().date),database.getTargets(),database.getWeights()]);set({day,targets,weights,ready:true});},
 setDate:async(date)=>{const day=await database.getDay(date);set({date,day});},
 addEntry:async(entry)=>{const day={...get().day,entries:[...get().day.entries,entry]};await database.saveDay(day);set({day});},
 removeEntry:async(id)=>{const day={...get().day,entries:get().day.entries.filter(x=>x.id!==id)};await database.saveDay(day);set({day});},
 setWater:async(waterMl)=>{const day={...get().day,waterMl};await database.saveDay(day);set({day});},
 addExercise:async(exercise)=>{const day={...get().day,exercises:[...get().day.exercises,exercise]};await database.saveDay(day);set({day});},
 removeExercise:async(id)=>{const day={...get().day,exercises:get().day.exercises.filter(x=>x.id!==id)};await database.saveDay(day);set({day});},
 setTargets:async(targets)=>{await database.saveTargets(targets);set({targets});},
 addWeight:async(v)=>{await database.saveWeight(v);set({weights:await database.getWeights()});}
}));