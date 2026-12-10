import { useEffect, useMemo, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Activity, Apple, Dumbbell, ArrowLeft, ArrowRight, BarChart3, CalendarDays, Check, Droplets, Globe2, Home, Plus, Search, Settings, Target, TrendingUp, Utensils, Weight, X } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { macrosMenu } from './data/macros-menu';
import { exerciseLibrary } from './lib/planner/exercises';
import { useTracker } from './store/useTracker';
import { exportAll, importAll, deleteAll, getDay, getProfile, saveProfile, getAllDays } from './db';
import type { Food, MealKey, DiaryEntry, Profile, Targets } from './types';
import { APP_NAME } from './config';
import { supabase } from './lib/supabase';
import { syncFromCloud } from './db';

const MEALS:MealKey[]=['breakfast','lunch','dinner','snacks'];
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
const fmt=(v:number)=>Math.round(v).toLocaleString();
const nutrient=(food:Food,grams:number)=>Object.fromEntries(Object.entries(food.per100g).map(([k,v])=>[k,v*grams/100])) as Food['per100g'];
const uid=()=>globalThis.crypto?.randomUUID?.()||String(Date.now()+Math.random());

function App(){
 const {t,i18n}=useTranslation();const nav=useNavigate();const location=useLocation();
 const [authStatus,setAuthStatus]=useState<'checking'|'signed-in'|'signed-out'>('checking');
 const {date,day,targets,weights,ready,refresh,setDate,addEntry,removeEntry,setWater,addExercise,removeExercise,setTargets}=useTracker();
 const [screen,setScreen]=useState('diary');const [query,setQuery]=useState('');const [showSearch,setShowSearch]=useState(false);
 const [range,setRange]=useState(7);const [profile,setProfile]=useState<Profile>({age:30,sex:'male',weightKg:80,heightCm:175,activity:'moderate',goal:'maintain'});
 const [showProfile,setShowProfile]=useState(false);const [notice,setNotice]=useState('');
 const [countExercise,setCountExercise]=useState(()=>localStorage.getItem('gcc-count-exercise')!=='false');

 useEffect(()=>{let alive=true;const {data:listener}=supabase.auth.onAuthStateChange((_event,session)=>{if(alive)setAuthStatus(session?'signed-in':'signed-out');});void supabase.auth.getSession().then(({data,error})=>{if(alive)setAuthStatus(!error&&data.session?'signed-in':'signed-out');}).catch(()=>{if(alive)setAuthStatus('signed-out');});return()=>{alive=false;listener.subscription.unsubscribe();};},[]);

 useEffect(()=>{if(authStatus!=='signed-in')return;let alive=true;void syncFromCloud().then(async()=>{if(!alive)return;await refresh();const savedProfile=await getProfile();if(!alive)return;setProfile(savedProfile);}).catch(error=>{console.error('MACROS tracker account sync:',error);if(alive)setNotice('Your tracker could not sync. Please refresh and try again.');});return()=>{alive=false;};},[authStatus,refresh]);
 useEffect(()=>{setScreen(location.pathname.replace(/^\//,'')||'diary');},[location.pathname]);
 useEffect(()=>{document.title=APP_NAME;document.documentElement.lang=i18n.language;document.documentElement.dir=i18n.language==='ar'?'rtl':'ltr';document.documentElement.dataset.theme=localStorage.getItem('gcc-theme')||'light';},[i18n.language]);
 const totals=useMemo(()=>day.entries.reduce((a,e)=>({calories:a.calories+e.nutrients.calories,protein:a.protein+e.nutrients.protein,carbs:a.carbs+e.nutrients.carbs,fat:a.fat+e.nutrients.fat,fiber:a.fiber+e.nutrients.fiber,sugar:a.sugar+e.nutrients.sugar,sodium:a.sodium+e.nutrients.sodium}),{calories:0,protein:0,carbs:0,fat:0,fiber:0,sugar:0,sodium:0}),[day.entries]);
 const exerciseCalories=day.exercises.reduce((sum,e)=>sum+e.calories,0);
 const budgetExercise=countExercise?exerciseCalories:0;
 const remaining=targets.calories-totals.calories+budgetExercise;
 const bmr=10*profile.weightKg+6.25*profile.heightCm-5*profile.age+(profile.sex==='male'?5:-161);
 const factor={sedentary:1.2,light:1.375,moderate:1.55,active:1.725,'very active':1.9}[profile.activity];
 const suggested=Math.round(bmr*factor*(profile.age<18?1:profile.goal==='lose'?.8:profile.goal==='gain'?1.1:1));
 const addMenuMeal=async(food:Food,slot:MealKey)=>{const amount=food.servings.find(s=>s.is_default)?.grams||350;const entry:DiaryEntry={id:uid(),date,meal:slot,foodId:food.id,foodName:i18n.language==='ar'&&food.name_ar?food.name_ar:food.name_en,grams:amount,nutrients:nutrient(food,amount)};await addEntry(entry);setNotice(food.name_en+' added to '+slot);setTimeout(()=>setNotice(''),2200);};
 const changeDay=(delta:number)=>{const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+delta);void setDate(todayString(d));};
 const changeTargets=async(k:keyof Targets,v:number)=>setTargets({...targets,[k]:v});
 const copyPreviousDay=async()=>{const d=new Date(date+'T12:00:00');d.setDate(d.getDate()-1);const previous=await getDay(todayString(d));for(const entry of previous.entries)await addEntry({...entry,id:uid(),date});setNotice(previous.entries.length?'Previous day copied':'No foods found on the previous day');setTimeout(()=>setNotice(''),2500);};
 const showScreen=(name:string)=>{setScreen(name);nav('/'+name);};
 const exportBackup=async()=>{const blob=new Blob([JSON.stringify(await exportAll(),null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='gcc-macro-tracker-backup.json';a.click();URL.revokeObjectURL(a.href);};
 const importBackup=async(file:File)=>{try{await importAll(JSON.parse(await file.text()));await refresh();setNotice('Backup imported');}catch{setNotice('Backup could not be imported. Check the file format.');}};
 if(authStatus==='checking')return <div className="loading"><div className="brand-mark">M</div><span>Checking your MACROS account…</span></div>;
 if(authStatus==='signed-out')return <div className="loading"><div className="brand-mark">M</div><h2>Sign in to MACROS</h2><span>Your nutrition diary is private and linked to your MACROS account.</span><a className="primary-btn" href="../login.html">Sign in / Create account</a></div>;
 if(!ready)return <div className="loading"><div className="brand-mark">M</div><span>Syncing your personal nutrition data…</span></div>;
 return <div className="app-shell">
  <aside className="sidebar">
   <div className="brand"><div className="brand-mark">M</div><div><b>MACROS</b><small>NUTRITION TRACKER</small></div></div>
   <div className="side-label">TRACK</div>
   <nav>{[['diary',Utensils,t('diary')],['coach',Dumbbell,'Training coach'],['nutrition',Apple,t('nutrition')],['progress',TrendingUp,t('progress')]].map(([id,Icon,label]:any)=><button key={id} className={screen===id?'side-link active':'side-link'} onClick={()=>showScreen(id)}><Icon size={18}/><span>{label}</span></button>)}</nav>
   <div className="side-bottom"><button className="side-link" onClick={()=>showScreen('settings')}><Settings size={18}/><span>{t('settings')}</span></button><div className="offline-note"><span className="online-dot"/> Synced to your MACROS account</div></div>
  </aside>
  <main className="main-area">
   <header className="topbar"><div><div className="eyebrow">MACROS · DAILY TRACKER</div><h1>{screen==='diary'?t('diary'):screen==='coach'?'Training coach':screen==='nutrition'?t('nutrition'):screen==='progress'?t('progress'):t('settings')}</h1></div><div className="top-actions"><button className="icon-btn" title="Language" onClick={()=>i18n.changeLanguage(i18n.language==='en'?'ar':'en')}><Globe2 size={18}/><span>{i18n.language.toUpperCase()}</span></button><button className="avatar" onClick={()=>setShowProfile(true)}>A</button></div></header>
   {notice&&<div className="toast"><Check size={16}/>{notice}</div>}
   <Routes>
    <Route path="/" element={<Diary {...{t,date,day,totals,targets,remaining,changeDay,showMenu:showSearch,showSearch:setShowSearch,removeEntry,setWater,onDateChange:setDate,exerciseCalories:budgetExercise,addExercise,removeExercise,copyPreviousDay,profileWeight:profile.weightKg,menuFoods:macrosMenu,addMenuMeal,query,setQuery}}/>}/>
    <Route path="/diary" element={<Diary {...{t,date,day,totals,targets,remaining,changeDay,showMenu:showSearch,showSearch:setShowSearch,removeEntry,setWater,onDateChange:setDate,exerciseCalories:budgetExercise,addExercise,removeExercise,copyPreviousDay,profileWeight:profile.weightKg,menuFoods:macrosMenu,addMenuMeal,query,setQuery}}/>}/>
    <Route path="/coach" element={<TrainingCoach/>}/>
    <Route path="/nutrition" element={<Nutrition {...{t,totals,targets,day}}/>}/>
    <Route path="/progress" element={<Progress {...{t,weights,range,setRange,targets}}/>}/>
    <Route path="/settings" element={<SettingsPage {...{t,targets,changeTargets,exportBackup,importBackup,countExercise,setCountExercise}}/>}/>
    <Route path="*" element={<Diary {...{t,date,day,totals,targets,remaining,changeDay,showMenu:showSearch,showSearch:setShowSearch,removeEntry,setWater,onDateChange:setDate,exerciseCalories:budgetExercise,addExercise,removeExercise,copyPreviousDay,profileWeight:profile.weightKg,menuFoods:macrosMenu,addMenuMeal,query,setQuery}}/>}/>
   </Routes>
   <footer className="app-footer">Meal nutrition is estimated from standard recipes. Your diary is private to your MACROS account.</footer>
  </main>
  <nav className="mobile-nav">{[['diary',Home],['coach',Dumbbell],['nutrition',Apple],['progress',BarChart3],['settings',Settings]].map(([id,Icon]:any)=><button key={id} className={screen===id?'mobile-active':''} onClick={()=>showScreen(String(id))}><Icon size={19}/><small>{t(String(id))}</small></button>)}</nav>

  {showProfile&&<ProfileModal onClose={()=>setShowProfile(false)} profile={profile} setProfile={setProfile} suggested={suggested} onApply={()=>{void saveProfile(profile).then(()=>setTargets({...targets,calories:suggested,protein:Math.round(profile.weightKg*1.8),fat:Math.round(suggested*.25/9),carbs:Math.max(0,Math.round((suggested-Math.round(profile.weightKg*1.8)*4-Math.round(suggested*.25/9)*9)/4))}));setShowProfile(false);}}/>}
 </div>;
}
function todayString(d:Date){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function ProgressBar({label,value,goal,color,unit='g'}:{label:string;value:number;goal:number;color:string;unit?:string}){const pct=goal?value/goal*100:0;return <div className="macro-row"><div className="macro-top"><b>{label}</b><span>{value.toFixed(1)} / {goal}{unit} <em>{Math.round(pct)}%</em></span></div><div className="track"><div className="fill" style={{width:Math.min(100,pct)+'%',background:pct>100?'#EF4444':color}}/></div></div>;}
type DiaryProps={t:(key:string)=>string;date:string;day:import('./types').DayRecord;totals:Food['per100g'];targets:Targets;remaining:number;changeDay:(delta:number)=>void;showMenu:boolean;showSearch:(open:boolean)=>void;menuFoods:typeof macrosMenu;addMenuMeal:(food:Food,slot:MealKey)=>Promise<void>;query:string;setQuery:(value:string)=>void;removeEntry:(id:string)=>Promise<void>;setWater:(ml:number)=>Promise<void>;onDateChange:(date:string)=>Promise<void>;exerciseCalories:number;addExercise:(entry:import('./types').ExerciseEntry)=>Promise<void>;removeExercise:(id:string)=>Promise<void>;copyPreviousDay:()=>Promise<void>;profileWeight:number};
function Diary({t,date,day,totals,targets,remaining,changeDay,showMenu,showSearch,menuFoods,addMenuMeal,query,setQuery,removeEntry,setWater,onDateChange,exerciseCalories:budgetExercise,addExercise,removeExercise,copyPreviousDay,profileWeight}:DiaryProps){
 const [meal,setMeal]=useState<MealKey>('breakfast');
 useEffect(()=>{if(showMenu)document.getElementById('macros-menu')?.scrollIntoView({behavior:'smooth',block:'start'});},[showMenu]);
 const [activity,setActivity]=useState('Walking');const [minutes,setMinutes]=useState('30');const [manualBurn,setManualBurn]=useState('');
 const met:Record<string,number>={Walking:3.5,Running:8,Cycling:6.8,'Strength training':5.0,Swimming:7.0};
 const estimatedBurn=Math.round((met[activity]||3.5)*(profileWeight||80)*(Math.max(1,Number(minutes)||30)/60));
 const water=day.waterMl;const dateLabel=new Date(date+'T12:00:00').toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
 const ring=Math.min(100,Math.max(0,(totals.calories-budgetExercise)/targets.calories*100));
 return <div className="page-content">
  <div className="date-row"><button className="icon-btn" onClick={()=>changeDay(-1)}><ArrowLeft size={18}/></button><div><CalendarDays size={17}/><b>{date===today()?'Today':dateLabel}</b><small>{dateLabel}</small></div><button className="icon-btn" onClick={()=>changeDay(1)}><ArrowRight size={18}/></button><input aria-label="Choose date" type="date" value={date} onChange={e=>void onDateChange(e.target.value)}/></div>
  <div className="copy-row"><button className="secondary-btn" onClick={()=>void copyPreviousDay()}>Copy previous day</button></div>
  <section className="hero-grid">
   <div className="card calorie-card"><div className="card-heading"><div><span className="eyebrow">DAILY ENERGY</span><h2>Calorie balance</h2></div><span className="pill">kcal</span></div><div className="calorie-content"><div className="ring" style={{background:'conic-gradient(#0F9D8A '+ring+'%, #e9eff0 0)'}}><div className="ring-inner"><strong>{fmt(Math.abs(remaining))}</strong><small>{remaining>=0?t('remaining'):'Over'}</small></div></div><div className="equation"><div><small>{t('goal')}</small><b>{fmt(targets.calories)}</b></div><span>−</span><div><small>Food</small><b>{fmt(totals.calories)}</b></div><span>+</span><div><small>Exercise</small><b>{fmt(budgetExercise)}</b></div><span>=</span><div className={remaining<0?'over':''}><small>{remaining>=0?t('remaining'):'Over'}</small><b>{fmt(Math.abs(remaining))}</b></div></div></div></div>
   <div className="card macro-card"><div className="card-heading"><div><span className="eyebrow">MACRO TARGETS</span><h2>Your daily macros</h2></div><Target size={20} className="muted-icon"/></div><ProgressBar label={t('carbs')} value={totals.carbs} goal={targets.carbs} color="#F5A524"/><ProgressBar label={t('protein')} value={totals.protein} goal={targets.protein} color="#3B82F6"/><ProgressBar label={t('fat')} value={totals.fat} goal={targets.fat} color="#EF6C5B"/></div>
  </section>
  <div className="section-head"><div><span className="eyebrow">TODAY'S MEALS</span><h2>Meals & snacks</h2></div><button className="primary-btn" onClick={()=>showSearch(true)}><Plus size={17}/>{t('addFood')}</button></div>
  <div className="meal-list">{MEALS.map(m=>{const entries=day.entries.filter(e=>e.meal===m);const kcal=entries.reduce((s,e)=>s+e.nutrients.calories,0);return <section className="card meal-card" key={m}><div className="meal-head"><div className="meal-icon">{m==='breakfast'?'☀️':m==='lunch'?'🥗':m==='dinner'?'🍽️':'🍎'}</div><div className="meal-title"><h3>{t(m)}</h3><small>{entries.length} items · {fmt(kcal)} kcal</small></div><button className="add-small" onClick={()=>{setMeal(m);showSearch(true)}}><Plus size={17}/></button></div>{entries.length?entries.map(e=><div className="diary-entry" key={e.id}><div><b>{e.foodName}</b><small>{e.grams} g · P {e.nutrients.protein.toFixed(1)}g · C {e.nutrients.carbs.toFixed(1)}g · F {e.nutrients.fat.toFixed(1)}g</small></div><strong>{fmt(e.nutrients.calories)} <small>kcal</small></strong><button className="remove-btn" onClick={()=>void removeEntry(e.id)} aria-label="Remove food"><X size={15}/></button></div>):<button className="meal-empty" onClick={()=>{setMeal(m);showSearch(true)}}><Plus size={15}/> Add your first food</button>}</section>})}</div>
  {showMenu&&<section id="macros-menu" className="card macros-menu-panel"><div className="section-head"><div><span className="eyebrow">FROM THE MACROS MENU</span><h2>Choose what you ate</h2><p className="menu-subtitle">Pick a meal and we’ll add its nutrition straight to your diary.</p></div><button className="icon-btn" onClick={()=>showSearch(false)} aria-label="Close menu"><X size={18}/></button></div><div className="menu-tabs">{MEALS.map(slot=><button key={slot} className={meal===slot?'selected':''} onClick={()=>setMeal(slot)}>{t(slot)}</button>)}</div><div className="search-box menu-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search MACROS meals"/></div><div className="macros-menu-list">{menuFoods.filter(food=>food.slots.includes(meal)&&(!query.trim()||[food.name_en,food.name_ar,...food.aliases].join(' ').toLowerCase().includes(query.toLowerCase()))).map(food=><article className="macros-menu-item" key={food.id}><div className="menu-food-mark">{food.category==='Snacks'?'✦':'M'}</div><div className="menu-food-copy"><b>{food.name_en}</b><small>{food.servings[0].label_en} · {Math.round(food.servings[0].grams)} g</small><span>{fmt(food.per100g.calories*food.servings[0].grams/100)} kcal · {Math.round(food.per100g.protein*food.servings[0].grams/100)}g protein</span></div><button className="primary-btn menu-add-btn" onClick={()=>void addMenuMeal(food,meal)}><Plus size={15}/> Add</button></article>)}{!menuFoods.some(food=>food.slots.includes(meal)&&(!query.trim()||[food.name_en,food.name_ar,...food.aliases].join(' ').toLowerCase().includes(query.toLowerCase())))&&<div className="empty-state">No MACROS meals match that search.</div>}</div><p className="menu-estimate-note">Nutrition values are estimates and will be refined using the final MACROS recipes.</p></section>}
  <section className="card exercise-card"><div className="card-heading"><div><span className="eyebrow">MOVEMENT</span><h2>Exercise log</h2></div><Activity size={19} color="#0F9D8A"/></div><div className="exercise-form"><select value={activity} onChange={e=>setActivity(e.target.value)}>{Object.keys(met).map(name=><option key={name}>{name}</option>)}</select><input aria-label="Exercise minutes" type="number" min="1" value={minutes} onChange={e=>setMinutes(e.target.value)} placeholder="Minutes"/><input aria-label="Calories burned" type="number" min="0" value={manualBurn} onChange={e=>setManualBurn(e.target.value)} placeholder={String(estimatedBurn)+' kcal'}/><button className="primary-btn" onClick={()=>{const mins=Math.max(1,Number(minutes)||30);void addExercise({id:uid(),date,name:activity,minutes:mins,calories:Math.max(0,Number(manualBurn)||estimatedBurn)});setManualBurn('');}}>Add</button></div><small className="estimate-note">Estimated using MET values and your saved body weight; enter calories manually to override.</small>{day.exercises.map(e=><div className="diary-entry" key={e.id}><div><b>{e.name}</b><small>{e.minutes} min</small></div><strong>{fmt(e.calories)} kcal</strong><button className="remove-btn" onClick={()=>void removeExercise(e.id)} aria-label="Remove exercise"><X size={15}/></button></div>)}</section><div className="lower-grid"><section className="card water-card"><div className="card-heading"><div><span className="eyebrow">HYDRATION</span><h2>{t('water')}</h2></div><Droplets color="#38BDF8"/></div><div className="water-value"><strong>{(water/1000).toFixed(1)}</strong><span> / {(targets.water/1000).toFixed(1)} L</span></div><div className="track water-track"><div className="fill" style={{width:Math.min(100,water/targets.water*100)+'%'}}/></div><div className="quick-add">{[150,250,500].map(v=><button onClick={()=>void setWater(water+v)}>+{v} ml</button>)}<button onClick={()=>void setWater(Math.max(0,water-250))}>−250 ml</button></div></section><section className="card nutrient-card"><div className="card-heading"><div><span className="eyebrow">MORE NUTRIENTS</span><h2>Daily details</h2></div></div><div className="nutrient-grid">{[['Fiber',totals.fiber,'g'],['Sugar',totals.sugar,'g'],['Sodium',totals.sodium,'mg']].map(([n,v,u]:any)=><div><small>{n}</small><b>{Number(v).toFixed(1)} {u}</b></div>)}</div></section></div>
 </div>;
}
function Nutrition({totals,targets,day}:any){
 const rows=[['Calories',totals.calories,targets.calories,'kcal','#0F9D8A'],['Protein',totals.protein,targets.protein,'g','#3B82F6'],['Carbs',totals.carbs,targets.carbs,'g','#F5A524'],['Fat',totals.fat,targets.fat,'g','#EF6C5B'],['Fiber',totals.fiber,targets.fiber,'g','#8BC34A'],['Sugar',totals.sugar,50,'g','#A78BFA'],['Sodium',totals.sodium,2300,'mg','#64748B']];
 const [view,setView]=useState('nutrients');
 const chart=[{name:'Carbs',value:totals.carbs*4,grams:totals.carbs,color:'#F5A524'},{name:'Protein',value:totals.protein*4,grams:totals.protein,color:'#3B82F6'},{name:'Fat',value:totals.fat*9,grams:totals.fat,color:'#EF6C5B'}];
 const mealData=['breakfast','lunch','dinner','snacks'].map(m=>({meal:m,calories:day.entries.filter((e:any)=>e.meal===m).reduce((sum:number,e:any)=>sum+e.nutrients.calories,0)}));
 return <div className="page-content">
  <div className="section-head"><div><span className="eyebrow">DAILY BREAKDOWN</span><h2>Understand your nutrition</h2></div><div className="segmented">{['nutrients','macros','meals'].map(v=><button key={v} className={view===v?'selected':''} onClick={()=>setView(v)}>{v==='nutrients'?'Nutrients':v==='macros'?'Macros':'Meals'}</button>)}</div></div>
  {view==='nutrients'?<div className="card nutrition-table"><div className="table-title"><b>Nutrient</b><b>Consumed / Goal</b></div>{rows.map(([n,v,g,u,c]:any)=><div className="nutrient-line" key={n}><div className="nutrient-name"><i style={{background:c}}/><b>{n}</b></div><div className="nutrient-value"><span>{n==='Calories'?fmt(v):Number(v).toFixed(1)} / {g} {u}</span><div className="track"><div className="fill" style={{width:Math.min(100,v/g*100)+'%',background:c}}/></div></div><strong>{Math.round(v/g*100)}%</strong></div>)}</div>
  :view==='macros'?<div className="card chart-card"><h3>Macro calorie split</h3><div className="donut-layout"><ResponsiveContainer width="100%" height={250}><PieChart><Pie data={chart} dataKey="value" nameKey="name" innerRadius={65} outerRadius={95} paddingAngle={3}>{chart.map(x=><Cell key={x.name} fill={x.color}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer><div className="macro-split">{chart.map(x=><div key={x.name}><span style={{background:x.color}}/><b>{x.name}</b><strong>{x.grams.toFixed(1)} g · {Math.round(x.value)} kcal</strong></div>)}</div></div></div>
  :<div className="card chart-card"><h3>Calories by meal</h3><ResponsiveContainer width="100%" height={300}><BarChart data={mealData}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="meal"/><YAxis/><Tooltip/><Bar dataKey="calories" fill="#0F9D8A" radius={[8,8,0,0]}/></BarChart></ResponsiveContainer></div>}
 </div>;
}
function Progress({weights,range,setRange,targets}:any){
 const [days,setDays]=useState<any[]>([]);
 useEffect(()=>{void getAllDays().then(setDays);},[]);
 const cutoff=new Date(today()+'T12:00:00');cutoff.setDate(cutoff.getDate()-range+1);const minDate=todayString(cutoff);
 const selected=days.filter(d=>d.date>=minDate&&d.date<=today()).sort((a,b)=>a.date.localeCompare(b.date));
 const daily=selected.map(d=>({date:d.date.slice(5),calories:d.entries.reduce((sum:number,e:any)=>sum+e.nutrients.calories,0),protein:d.entries.reduce((sum:number,e:any)=>sum+e.nutrients.protein,0),carbs:d.entries.reduce((sum:number,e:any)=>sum+e.nutrients.carbs,0),fat:d.entries.reduce((sum:number,e:any)=>sum+e.nutrients.fat,0),water:d.waterMl/1000,exercise:d.exercises.reduce((sum:number,e:any)=>sum+e.calories,0)}));
 const avg=(key:string)=>daily.length?daily.reduce((sum:number,d:any)=>sum+d[key],0)/daily.length:0;
 const adherence=daily.length?Math.round(daily.filter((d:any)=>Math.abs(d.calories-targets.calories)<=targets.calories*.1).length/daily.length*100):0;
 const weightData=weights.filter((w:any)=>w.date>=minDate).map((w:any)=>({date:w.date.slice(5),weight:w.weightKg}));
 const exportCsv=()=>{const csv=['date,calories,protein_g,carbs_g,fat_g,water_l,exercise_kcal',...daily.map(d=>[d.date,d.calories,d.protein.toFixed(1),d.carbs.toFixed(1),d.fat.toFixed(1),d.water.toFixed(2),d.exercise].join(','))].join('\n');const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));link.download='gcc-macro-progress.csv';link.click();URL.revokeObjectURL(link.href);};
 return <div className="page-content">
  <div className="section-head"><div><span className="eyebrow">YOUR JOURNEY</span><h2>Progress over time</h2></div><div className="segmented">{[7,30,90].map(n=><button key={n} className={range===n?'selected':''} onClick={()=>setRange(n)}>{n}d</button>)}</div></div>
  <section className="stats-grid"><div className="card stat-card"><span>Average calories</span><strong>{daily.length?fmt(avg('calories')):'—'}</strong><small>kcal / logged day</small></div><div className="card stat-card"><span>Average protein</span><strong>{daily.length?avg('protein').toFixed(1)+' g':'—'}</strong><small>per logged day</small></div><div className="card stat-card"><span>Days logged</span><strong>{daily.length}</strong><small>of {range} days</small></div><div className="card stat-card"><span>Calorie adherence</span><strong>{daily.length?adherence+'%':'—'}</strong><small>within ±10% of target</small></div></section>
  <section className="card chart-card"><div className="card-heading"><div><span className="eyebrow">ENERGY INTAKE</span><h2>Daily calories</h2></div><button className="secondary-btn" onClick={exportCsv}>Export CSV</button></div>{daily.length?<ResponsiveContainer width="100%" height={260}><BarChart data={daily}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="date"/><YAxis/><Tooltip/><ReferenceLine y={targets.calories} stroke="#F5A524" strokeDasharray="5 5"/><Bar dataKey="calories" fill="#0F9D8A" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer>:<div className="empty-state"><BarChart3 size={26}/><b>No diary history yet</b><span>Log meals to build your calorie trend.</span></div>}</section>
  <section className="card chart-card"><h2>Macro trend</h2>{daily.length?<ResponsiveContainer width="100%" height={250}><BarChart data={daily}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="date"/><YAxis/><Tooltip/><Bar dataKey="carbs" stackId="a" fill="#F5A524"/><Bar dataKey="protein" stackId="a" fill="#3B82F6"/><Bar dataKey="fat" stackId="a" fill="#EF6C5B"/></BarChart></ResponsiveContainer>:<div className="empty-state">Your macro trend will appear after logging meals.</div>}</section>
  <section className="card chart-card"><div className="card-heading"><div><span className="eyebrow">BODY WEIGHT</span><h2>Weight trend</h2></div><Weight color="#0F9D8A"/></div>{weightData.length?<ResponsiveContainer width="100%" height={250}><LineChart data={weightData}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="date"/><YAxis domain={['dataMin - 2','dataMax + 2']}/><Tooltip/><Line type="monotone" dataKey="weight" stroke="#0F9D8A" strokeWidth={3} dot={{r:4}}/></LineChart></ResponsiveContainer>:<div className="empty-state"><Weight size={28}/><b>Your progress starts here</b><span>Record your weight below to see your trend.</span></div>}</section>
  <section className="card chart-card"><h2>Water intake</h2>{daily.length?<ResponsiveContainer width="100%" height={220}><BarChart data={daily}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="date"/><YAxis/><Tooltip/><ReferenceLine y={targets.water/1000} stroke="#F5A524" strokeDasharray="5 5"/><Bar dataKey="water" fill="#38BDF8" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer>:<div className="empty-state">Water history appears as you track hydration.</div>}</section>
  <WeightLogger/>
 </div>;
}
function WeightLogger(){const {addWeight}=useTracker();const [v,setV]=useState('');const [waist,setWaist]=useState('');const [bodyFat,setBodyFat]=useState('');return <section className="card log-card"><h3>Log today's measurements</h3><div className="measurement-form"><input type="number" step=".1" value={v} onChange={e=>setV(e.target.value)} placeholder="Weight in kg"/><input type="number" step=".1" value={waist} onChange={e=>setWaist(e.target.value)} placeholder="Waist cm (optional)"/><input type="number" step=".1" value={bodyFat} onChange={e=>setBodyFat(e.target.value)} placeholder="Body fat % (optional)"/><button className="primary-btn" onClick={()=>{if(Number(v)>0){void addWeight({date:today(),weightKg:Number(v),waistCm:Number(waist)||undefined,bodyFat:Number(bodyFat)||undefined});setV('');setWaist('');setBodyFat('');}}}>Save measurements</button></div></section>}
function SettingsPage({t,targets,changeTargets,exportBackup,importBackup,countExercise,setCountExercise}:any){const [theme,setTheme]=useState(localStorage.getItem('gcc-theme')||'light');const fields=[['calories','Calories (kcal)',100],['protein','Protein (g)',1],['carbs','Carbs (g)',1],['fat','Fat (g)',1],['fiber','Fiber (g)',1],['water','Water (ml)',50]];const toggleTheme=(v:string)=>{setTheme(v);localStorage.setItem('gcc-theme',v);document.documentElement.dataset.theme=v;};return <div className="page-content"><section className="card settings-card"><div className="card-heading"><div><span className="eyebrow">PERSONAL GOALS</span><h2>{t('settingsTitle')}</h2></div><Target color="#0F9D8A"/></div><div className="settings-grid">{fields.map(([k,label,step]:any)=><label className="field-label">{label}<input type="number" min="0" step={step} value={targets[k]} onChange={e=>void changeTargets(k,Number(e.target.value))}/></label>)}</div></section><section className="card settings-card"><h2>Preferences</h2><label className="field-label">{t('theme')}<select value={theme} onChange={e=>toggleTheme(e.target.value)}><option value="light">{t('light')}</option><option value="dark">{t('dark')}</option></select></label><label className="check-label exercise-toggle"><input type="checkbox" checked={countExercise} onChange={e=>{setCountExercise(e.target.checked);localStorage.setItem('gcc-count-exercise',String(e.target.checked));}}/> Count exercise calories toward your daily budget</label><div className="settings-actions"><button className="secondary-btn" onClick={exportBackup}>{t('export')}</button><label className="secondary-btn file-label">{t('import')}<input type="file" accept="application/json" onChange={e=>e.target.files?.[0]&&void importBackup(e.target.files[0])}/></label><button className="danger-btn" onClick={()=>{if(confirm('Delete all tracker data from this device? This cannot be undone.'))void deleteAll().then(()=>location.reload());}}>{t('delete')}</button></div></section></div>}

function ProfileModal({onClose,profile,setProfile,suggested,onApply}:any){const update=(k:keyof Profile,v:any)=>setProfile({...profile,[k]:v});return <div className="modal-backdrop" onClick={onClose}><div className="food-detail-modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">PERSONAL CALCULATOR</span><h2>Your daily target</h2></div><button className="icon-btn" onClick={onClose}><X/></button></div><div className="settings-grid">{[['age','Age'],['weightKg','Weight (kg)'],['heightCm','Height (cm)']].map(([k,l]:any)=><label className="field-label">{l}<input type="number" value={profile[k]} onChange={e=>update(k,Number(e.target.value))}/></label>)}</div><label className="field-label">Sex<select value={profile.sex} onChange={e=>update('sex',e.target.value)}><option value="male">Male</option><option value="female">Female</option></select></label><label className="field-label">Activity<select value={profile.activity} onChange={e=>update('activity',e.target.value)}>{['sedentary','light','moderate','active','very active'].map(x=><option>{x}</option>)}</select></label><label className="field-label">Goal<select value={profile.goal} onChange={e=>update('goal',e.target.value)}><option value="lose">Lose weight</option><option value="maintain">Maintain</option><option value="gain">Gain weight</option></select></label><div className="detail-calories"><strong>{suggested.toLocaleString()} kcal</strong><span>Estimated daily target · Mifflin-St Jeor</span></div>{profile.age<18?<p className="warning-text">For users under 18, a calorie deficit is not suggested. Speak with a doctor or dietitian.</p>:suggested<(profile.sex==='male'?1500:1200)?<p className="warning-text">This estimate is below the general safety threshold. Please consult a qualified dietitian.</p>:null}<p className="disclaimer">Estimates only; not medical advice.</p><button className="primary-btn full-btn" onClick={onApply}>Apply calorie target</button></div></div>}


function ExerciseIllustration({kind}:{kind:string}){
 const poses:Record<string,{head:[number,number];body:string;arms:string;legs:string}> = {
  squat:{head:[75,25],body:'M75 39 L72 70',arms:'M72 48 L48 62 M72 48 L100 62',legs:'M72 70 L53 96 L42 121 M72 70 L94 94 L106 121'},
  hinge:{head:[100,42],body:'M93 55 L66 77',arms:'M86 60 L56 86 M86 60 L112 78',legs:'M66 77 L56 103 L56 123 M66 77 L87 101 L91 123'},
  'push-up':{head:[35,75],body:'M49 79 L96 86',arms:'M56 80 L61 103 M86 84 L90 105',legs:'M96 86 L117 95 L130 98'},
  bridge:{head:[33,93],body:'M47 93 L82 73',arms:'M48 94 L39 108 M48 94 L57 108',legs:'M82 73 L105 83 L115 112 M82 73 L105 80 L125 80'},
  lunge:{head:[75,24],body:'M75 39 L75 69',arms:'M75 48 L53 64 M75 48 L98 63',legs:'M75 69 L53 91 L43 119 M75 69 L97 84 L112 119'},
  'bird-dog':{head:[43,57],body:'M52 65 L89 69',arms:'M59 65 L53 92 M83 67 L90 91',legs:'M89 69 L112 50 L130 48 M89 69 L110 83 L127 83'},
  'calf-raise':{head:[75,22],body:'M75 37 L75 73',arms:'M75 47 L51 62 M75 47 L99 62',legs:'M75 73 L64 100 L64 117 M75 73 L86 100 L86 117'},
  march:{head:[75,22],body:'M75 37 L75 70',arms:'M75 47 L54 66 M75 47 L97 60',legs:'M75 70 L56 91 L49 117 M75 70 L96 89 L105 111'},
  shuffle:{head:[75,22],body:'M75 37 L75 69',arms:'M75 47 L49 58 M75 47 L101 58',legs:'M75 69 L55 90 L43 112 M75 69 L99 88 L116 105'},
  'dead-bug':{head:[33,90],body:'M46 91 L86 91',arms:'M57 91 L53 58 M75 91 L85 61',legs:'M86 91 L104 67 L119 67 M86 91 L104 112 L120 112'},
  balance:{head:[75,22],body:'M75 37 L75 72',arms:'M75 48 L50 65 M75 48 L99 65',legs:'M75 72 L74 103 L74 120 M75 72 L101 84 L111 92'},
  rotation:{head:[43,45],body:'M48 58 L81 75',arms:'M53 61 L85 46 M53 61 L27 49',legs:'M81 75 L104 94 L116 111 M81 75 L58 97 L48 111'}
 };
 const p=poses[kind]||poses.squat;
 return <svg viewBox="0 0 150 135" role="img" aria-label="Exercise movement illustration" className="exercise-illustration">
  <path d="M12 123 H138" stroke="#DCE2F5" strokeWidth="3" strokeLinecap="round"/>
  <circle cx={p.head[0]} cy={p.head[1]} r="10" fill="#6B7FFF"/>
  <path d={p.body} stroke="#5368E8" strokeWidth="8" strokeLinecap="round" fill="none"/>
  <path d={p.arms} stroke="#6B7FFF" strokeWidth="7" strokeLinecap="round" fill="none"/>
  <path d={p.legs} stroke="#5368E8" strokeWidth="8" strokeLinecap="round" fill="none"/>
  <circle cx="130" cy="18" r="4" fill="#AAB5FF"/><circle cx="18" cy="22" r="3" fill="#AAB5FF"/>
 </svg>;
}

function TrainingCoach(){
 const [level,setLevel]=useState<'beginner'|'intermediate'|'advanced'>('beginner');
 const [goal,setGoal]=useState('general-fitness');
 const [sport,setSport]=useState('General fitness');
 const [days,setDays]=useState(3);
 const [minutes,setMinutes]=useState(45);
 const [filter,setFilter]=useState('all');
 const [search,setSearch]=useState('');
 const [draft,setDraft]=useState<string[]>([]);
 const [sessionName,setSessionName]=useState('My training session');
 const [saved,setSaved]=useState(false);
 const catalog=exerciseLibrary.filter(x=>(filter==='all'||x.category===filter)&&(level==='beginner'||x.level!=='beginner'||filter==='warmup')&&(x.name.toLowerCase().includes(search.toLowerCase())||x.nameAr.includes(search)));
 const add=(id:string)=>{setDraft(old=>old.includes(id)?old:[...old,id]);setSaved(false);};
 const remove=(id:string)=>{setDraft(old=>old.filter(x=>x!==id));setSaved(false);};
 const saveDraft=()=>{localStorage.setItem('macros-training-draft',JSON.stringify({sport,goal,level,days,minutes,sessionName,exerciseIds:draft,updatedAt:new Date().toISOString(),status:'draft'}));setSaved(true);};
 const loadDraft=()=>{try{const x=JSON.parse(localStorage.getItem('macros-training-draft')||'null');if(x){setSport(x.sport||sport);setGoal(x.goal||goal);setLevel(x.level||level);setDays(x.days||days);setMinutes(x.minutes||minutes);setSessionName(x.sessionName||sessionName);setDraft(Array.isArray(x.exerciseIds)?x.exerciseIds:[]);setSaved(true);}}catch{setSaved(false);}};
 useEffect(()=>{loadDraft();},[]);
 return <div className="page-content training-page">
  <section className="training-hero"><div><span className="eyebrow">MACROS PERFORMANCE</span><h2>Your training, organised.</h2><p>Build a practical session around your sport, schedule and available equipment.</p></div><div className="training-hero-mark"><Dumbbell size={34}/></div></section>
  <section className="card training-profile-card"><div className="section-head"><div><span className="eyebrow">01 · YOUR PROFILE</span><h2>Set your training preferences</h2></div><span className="draft-pill">Personal setup</span></div>
   <div className="training-fields">
    <label>Sport or activity<select value={sport} onChange={e=>setSport(e.target.value)}>{['General fitness','Football','Futsal','Basketball','Volleyball','Tennis','Padel','Badminton','Swimming','Running','Cycling','Boxing','Karting'].map(x=><option key={x}>{x}</option>)}</select></label>
    <label>Experience level<select value={level} onChange={e=>setLevel(e.target.value as typeof level)}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label>
    <label>Main goal<select value={goal} onChange={e=>setGoal(e.target.value)}><option value="general-fitness">General fitness</option><option value="performance">Sport performance</option><option value="muscle-gain">Build muscle</option><option value="fat-loss">Fat loss</option><option value="event-prep">Event preparation</option><option value="healthy-ageing">Healthy ageing</option></select></label>
    <label>Days per week<select value={days} onChange={e=>setDays(Number(e.target.value))}>{[1,2,3,4,5,6].map(x=><option key={x} value={x}>{x} days</option>)}</select></label>
    <label>Session length<select value={minutes} onChange={e=>setMinutes(Number(e.target.value))}>{[30,45,60,75,90].map(x=><option key={x} value={x}>{x} minutes</option>)}</select></label>
   </div>
   <p className="training-note">These settings organise your draft only. They do not automatically calculate a medically cleared or sport-specific prescription.</p>
  </section>
  <div className="training-workspace">
   <section className="card exercise-library-card"><div className="section-head"><div><span className="eyebrow">02 · MOVEMENT LIBRARY</span><h2>Choose your exercises</h2></div><span className="count-pill">{catalog.length} movements</span></div>
    <div className="training-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Find an exercise"/></div>
    <div className="exercise-filters">{['all','warmup','strength','conditioning','prehab','mobility'].map(x=><button key={x} className={filter===x?'selected':''} onClick={()=>setFilter(x)}>{x==='all'?'All':x[0].toUpperCase()+x.slice(1)}</button>)}</div>
    <div className="exercise-catalog">{catalog.map(ex=><article className="exercise-tile" key={ex.id}>
      <div className="exercise-art"><ExerciseIllustration kind={ex.illustration}/></div>
      <div className="exercise-tile-copy"><div className="exercise-title-row"><h3>{ex.name}</h3><span>{ex.level}</span></div><p className="arabic-exercise" lang="ar" dir="rtl">{ex.nameAr}</p><small>{ex.primaryMuscles.join(' · ')}</small><p>{ex.instructions[0]}</p><div className="exercise-meta"><span>{ex.category}</span><span>{ex.equipment.length?ex.equipment.join(', '):'No equipment'}</span></div>
       <div className="exercise-detail"><b>Coaching cues</b><ul>{ex.cues.map(c=><li key={c}>{c}</li>)}</ul><p><b>Easier:</b> {ex.regression}</p><p><b>Progress:</b> {ex.progression}</p></div>
      </div><button className={draft.includes(ex.id)?'exercise-add added':'exercise-add'} onClick={()=>draft.includes(ex.id)?remove(ex.id):add(ex.id)}>{draft.includes(ex.id)?'Added ✓':'+ Add to session'}</button>
    </article>)}</div>
    {!catalog.length&&<div className="empty-state">No movements match this search.</div>}
   </section>
   <aside className="card session-builder"><span className="eyebrow">03 · SESSION BUILDER</span><h2>Your draft session</h2><label className="session-name-field">Session name<input value={sessionName} onChange={e=>{setSessionName(e.target.value);setSaved(false);}}/></label>
    <div className="session-summary"><div><small>Sport</small><b>{sport}</b></div><div><small>Schedule</small><b>{days} × {minutes} min / week</b></div></div>
    <div className="session-list">{draft.length?draft.map((id,i)=>{const ex=exerciseLibrary.find(x=>x.id===id);return ex?<div className="session-exercise" key={id}><span>{String(i+1).padStart(2,'0')}</span><div><b>{ex.name}</b><small>{ex.category} · {ex.level}</small></div><button onClick={()=>remove(id)} aria-label={'Remove '+ex.name}>×</button></div>:null;}):<div className="session-empty"><Dumbbell size={24}/><b>No exercises yet</b><span>Add movements from the library to build a session.</span></div>}</div>
    <button className="primary-btn full-btn" onClick={saveDraft} disabled={!draft.length}>Save training draft</button>{saved&&<p className="saved-message">Draft saved on this device.</p>}
    <p className="training-note">This is an editable draft, not a reviewed training plan. You can change or remove movements at any time.</p>
   </aside>
  </div>
  <section className="training-safety"><b>Training safely</b><p>Start at a comfortable level and progress gradually. Stop if you experience chest pain, dizziness, unusual breathlessness or sharp pain. If you have a medical condition, are pregnant or returning from injury, seek guidance from a qualified professional before using a training plan.</p></section>
 </div>;
}

export default App;