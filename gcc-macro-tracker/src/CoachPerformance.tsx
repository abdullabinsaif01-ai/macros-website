import { useEffect, useMemo, useState } from 'react';
import { Activity, BarChart3, ClipboardCheck, HeartPulse, Save, Target, Utensils } from 'lucide-react';
import { supabase } from './lib/supabase';
import './coach-performance.css';

type Tab = 'overview' | 'assessment' | 'progress' | 'recovery' | 'nutrition';
type Test = { id:string; label:string; unit:string; value:string };
type Entry = { id:string; date:string; weight:string; sessions:string; sleep:string; energy:string; soreness:string; note:string };
type Recovery = { sleep:string; water:string; energy:string; soreness:string; readiness:string; note:string };
type Nutrition = { calories:string; protein:string; carbs:string; fat:string; water:string };
type Data = { tests:Test[]; entries:Entry[]; recovery:Recovery; nutrition:Nutrition };
const today = () => new Date().toISOString().slice(0,10);
const empty:Data = {
 tests:[], entries:[],
 recovery:{sleep:'',water:'',energy:'3',soreness:'3',readiness:'3',note:''},
 nutrition:{calories:'',protein:'',carbs:'',fat:'',water:''}
};
const testOptions = [
 ['squat','Squat 5RM','kg'],['bench','Bench press 5RM','kg'],['deadlift','Deadlift 5RM','kg'],
 ['pushups','Push-ups','reps'],['pullups','Pull-ups','reps'],['plank','Plank hold','seconds'],
 ['run','1.5 km run','minutes'],['row','2 km row','minutes'],['swim','400 m swim','minutes'],
 ['jump','Vertical jump','cm'],['mobility','Sit-and-reach','cm']
];
const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
export default function CoachPerformance({userId}:{userId:string}) {
 const [tab,setTab]=useState<Tab>('overview');
 const [data,setData]=useState<Data>(empty);
 const [loaded,setLoaded]=useState(false);
 const [saving,setSaving]=useState(false);
 const [notice,setNotice]=useState('');
 const [testName,setTestName]=useState('squat');
 const [testValue,setTestValue]=useState('');
 const [entry,setEntry]=useState<Entry>({id:'',date:today(),weight:'',sessions:'',sleep:'',energy:'3',soreness:'3',note:''});
 const [recovery,setRecovery]=useState<Recovery>(empty.recovery);
 const [nutrition,setNutrition]=useState<Nutrition>(empty.nutrition);
 useEffect(()=>{let live=true;(async()=>{const {data:row,error}=await supabase.from('macro_coach_activity').select('payload').eq('user_id',userId).maybeSingle();if(error)throw error;if(!live)return;const p=(row?.payload||{}) as Partial<Data>;setData({...empty,...p,tests:p.tests||[],entries:p.entries||[]});setRecovery({...empty.recovery,...p.recovery});setNutrition({...empty.nutrition,...p.nutrition});setLoaded(true);})().catch(()=>{if(live){setLoaded(true);setNotice('Activity data could not be loaded. You can still enter data and try saving.');}});return()=>{live=false;};},[userId]);
 const save = async (next:Data) => {setSaving(true);setNotice('');try{const {error}=await supabase.from('macro_coach_activity').upsert({user_id:userId,payload:next,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)throw error;setData(next);setNotice('Saved securely to your MACROS account.');}catch(e:any){setNotice(e?.message||'Could not save. Please try again.');}finally{setSaving(false);}};
 const addTest=()=>{if(!testValue.trim())return;const option=testOptions.find(x=>x[0]===testName)!;const next={...data,tests:[...data.tests,{id:makeId(),label:option[1],unit:option[2],value:testValue.trim()}]};setTestValue('');void save(next);};
 const addEntry=()=>{if(!entry.weight&&!entry.sessions&&!entry.sleep&&!entry.note)return;const next={...data,entries:[entry,...data.entries].slice(0,60)};setEntry({id:'',date:today(),weight:'',sessions:'',sleep:'',energy:'3',soreness:'3',note:''});void save(next);};
 const latest=data.entries[0];
 const completion=latest?.sessions?Math.min(100,Math.round(Number(latest.sessions)/7*100)):0;
 const avgSleep=useMemo(()=>{const values=data.entries.slice(0,7).map(x=>Number(x.sleep)).filter(x=>x>0);return values.length?(values.reduce((a,b)=>a+b,0)/values.length).toFixed(1):'—';},[data.entries]);
 const updateRecovery=(key:keyof Recovery,value:string)=>setRecovery(p=>({...p,[key]:value}));
 const updateNutrition=(key:keyof Nutrition,value:string)=>setNutrition(p=>({...p,[key]:value}));
 const saveRecovery=()=>void save({...data,recovery,nutrition});
 const saveNutrition=()=>void save({...data,recovery,nutrition});
 const removeTest=(id:string)=>void save({...data,tests:data.tests.filter(t=>t.id!==id)});
 const removeEntry=(id:string)=>void save({...data,entries:data.entries.filter(t=>t.id!==id)});
 const nav:[Tab,string,any][]=[['overview','Overview',BarChart3],['assessment','Fitness tests',ClipboardCheck],['progress','Progress log',Activity],['recovery','Recovery',HeartPulse],['nutrition','Nutrition',Utensils]];
 if(!loaded)return <section className="cp-card"><p>Loading your performance data…</p></section>;
 return <section className="cp-section">
  <header className="cp-heading"><div><span className="coach-kicker">ATHLETE DEVELOPMENT</span><h3>Performance centre</h3><p>Your assessments, training history, recovery and MACROS nutrition targets in one place.</p></div><span className="cp-private">Private athlete record</span></header>
  <nav className="cp-tabs">{nav.map(([id,label,Icon])=><button key={id} className={tab===id?'active':''} onClick={()=>setTab(id)}><Icon size={16}/>{label}</button>)}</nav>
  {tab==='overview'&&<div className="cp-overview">
   <div className="cp-stats"><article><span>Fitness tests</span><b>{data.tests.length}</b><small>Recorded results</small></article><article><span>Progress entries</span><b>{data.entries.length}</b><small>Training history</small></article><article><span>Recent sleep</span><b>{avgSleep}{avgSleep!=='—'?'h':''}</b><small>Average of last 7 entries</small></article><article><span>Latest sessions</span><b>{latest?.sessions||'—'}</b><small>Sessions completed</small></article></div>
   <div className="cp-overview-grid"><article><h4><Target size={17}/> Latest assessment</h4>{data.tests.slice(-4).reverse().map(t=><p key={t.id}><b>{t.label}</b><span>{t.value} {t.unit}</span></p>)}{!data.tests.length&&<small>Record your first fitness test to start building a baseline.</small>}<button onClick={()=>setTab('assessment')}>Open fitness tests →</button></article><article><h4><HeartPulse size={17}/> Recovery check</h4><p>Energy <b>{recovery.energy}/5</b></p><p>Soreness <b>{recovery.soreness}/5</b></p><p>Readiness <b>{recovery.readiness}/5</b></p><small>Use these ratings to guide training intensity—not as a medical assessment.</small><button onClick={()=>setTab('recovery')}>Log recovery →</button></article></div>
   <div className="cp-note"><b>Progression rule:</b> increase training demand only when technique, performance and recovery remain consistent. If performance drops or pain increases, reduce load and reassess.</div>
  </div>}
  {tab==='assessment'&&<div className="cp-panel"><div className="cp-panel-title"><div><h4>Baseline & repeat testing</h4><p>Record a result, then repeat the same test under similar conditions to compare fairly.</p></div></div><div className="cp-form-row"><label>Test<select value={testName} onChange={e=>setTestName(e.target.value)}>{testOptions.map(t=><option key={t[0]} value={t[0]}>{t[1]} ({t[2]})</option>)}</select></label><label>Result<input type="number" min="0" step="any" value={testValue} onChange={e=>setTestValue(e.target.value)} placeholder="Enter result"/></label><button className="cp-primary" onClick={addTest} disabled={!testValue||saving}>Add result</button></div><div className="cp-record-list">{[...data.tests].reverse().map(t=><article key={t.id}><span><b>{t.label}</b><small>{t.unit}</small></span><strong>{t.value}</strong><button aria-label="Remove test" onClick={()=>removeTest(t.id)}>×</button></article>)}{!data.tests.length&&<p className="cp-empty">No tests recorded yet.</p>}</div><small className="cp-footnote">Use safe, familiar tests. Maximal lifts and maximal-effort testing should be supervised by a qualified coach.</small></div>}
  {tab==='progress'&&<div className="cp-panel"><h4>Weekly progress log</h4><p>Track bodyweight trends, completed sessions, sleep and how training feels.</p><div className="cp-form-grid"><label>Date<input type="date" value={entry.date} onChange={e=>setEntry(p=>({...p,date:e.target.value}))}/></label><label>Weight (kg)<input type="number" min="0" step="0.1" value={entry.weight} onChange={e=>setEntry(p=>({...p,weight:e.target.value}))}/></label><label>Sessions completed<input type="number" min="0" max="14" value={entry.sessions} onChange={e=>setEntry(p=>({...p,sessions:e.target.value}))}/></label><label>Sleep (hours/night)<input type="number" min="0" max="24" step="0.1" value={entry.sleep} onChange={e=>setEntry(p=>({...p,sleep:e.target.value}))}/></label><label>Energy (1–5)<select value={entry.energy} onChange={e=>setEntry(p=>({...p,energy:e.target.value}))}>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label><label>Soreness (1–5)<select value={entry.soreness} onChange={e=>setEntry(p=>({...p,soreness:e.target.value}))}>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label></div><label className="cp-full">Notes<textarea value={entry.note} onChange={e=>setEntry(p=>({...p,note:e.target.value}))} placeholder="What improved? What felt difficult? Any pain or unusual fatigue?"/></label><button className="cp-primary" onClick={addEntry} disabled={saving}>Save weekly entry</button><div className="cp-record-list">{data.entries.map(e=><article key={e.id}><span><b>{e.date}</b><small>{e.sessions||'—'} sessions · {e.sleep||'—'}h sleep · energy {e.energy}/5</small>{e.note&&<small>{e.note}</small>}</span><strong>{e.weight?e.weight+' kg':'—'}</strong><button onClick={()=>removeEntry(e.id)} aria-label="Remove entry">×</button></article>)}{!data.entries.length&&<p className="cp-empty">Your weekly history will appear here.</p>}</div></div>}
  {tab==='recovery'&&<div className="cp-panel"><h4>Daily recovery check-in</h4><p>Rate your current state and keep the trend visible. These are self-reported indicators, not a diagnosis.</p><div className="cp-form-grid"><label>Sleep last night (hours)<input type="number" min="0" max="24" step="0.1" value={recovery.sleep} onChange={e=>updateRecovery('sleep',e.target.value)}/></label><label>Hydration (litres)<input type="number" min="0" step="0.1" value={recovery.water} onChange={e=>updateRecovery('water',e.target.value)}/></label>{(['energy','soreness','readiness'] as (keyof Recovery)[]).map(k=><label key={k}>{k==='readiness'?'Training readiness':k[0].toUpperCase()+k.slice(1)} (1–5)<select value={recovery[k]} onChange={e=>updateRecovery(k,e.target.value)}>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label>)}</div><label className="cp-full">Recovery notes<textarea value={recovery.note} onChange={e=>updateRecovery('note',e.target.value)} placeholder="Stress, sleep quality, soreness location, unusual fatigue…"/></label><button className="cp-primary" onClick={saveRecovery} disabled={saving}>Save recovery check-in</button></div>}
  {tab==='nutrition'&&<div className="cp-panel"><h4>MACROS nutrition targets</h4><p>Set targets to compare against meals selected from the MACROS menu. These are targets you choose with appropriate guidance.</p><div className="cp-form-grid">{([['calories','Calories (kcal)'],['protein','Protein (g)'],['carbs','Carbohydrates (g)'],['fat','Fat (g)'],['water','Water (litres)']] as [keyof Nutrition,string][]).map(([k,label])=><label key={k}>{label}<input type="number" min="0" step="any" value={nutrition[k]} onChange={e=>updateNutrition(k,e.target.value)}/></label>)}</div><button className="cp-primary" onClick={saveNutrition} disabled={saving}>Save nutrition targets</button><div className="cp-note"><b>Meal integration:</b> the target fields are ready to connect to MACROS menu nutrition records. No meal values are fabricated or added before a menu item is selected.</div></div>}
  {notice&&<p className="cp-notice" role="status">{saving?'Saving…':notice}</p>}
 </section>;
}
