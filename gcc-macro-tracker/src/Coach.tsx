import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { supabase } from './lib/supabase';
import { generateCoachResponse } from './lib/coach-engine';
import { searchTrainingTerms } from './lib/coach-anatomy';
import MuscleMap from './MuscleMap';
import TrainingMethods from './TrainingMethods';
import TrainingVisuals from './TrainingVisuals';
import CoachPerformance from './CoachPerformance';

type Category = 'sport' | 'physique' | 'women' | 'general';
type Mode = 'plan' | 'checkin' | 'swap' | 'explain';
type Level = 'beginner' | 'advanced';
type CoachSection = 'dashboard'|'focus'|'builder'|'anatomy'|'methods'|'tests'|'progress'|'recovery'|'nutrition';
const normalizeLevel = (value: unknown): Level => value === 'advanced' || value === 'elite' ? 'advanced' : 'beginner';
type CoachProfile = {
  category: Category; focus: string; level: Level; days: number; minutes: number;
  equipment: string; injuries: string; age: string; weight: string; height: string;
  sex: string; mealGoal: string; cardio: string; womenContext: string; extra: string;
};
type Message = { role: 'user' | 'assistant'; content: string };

const initialProfile: CoachProfile = {
  category: 'sport', focus: '', level: 'beginner', days: 3, minutes: 45,
  equipment: 'Full gym', injuries: '', age: '', weight: '', height: '',
  sex: 'Prefer not to say', mealGoal: 'Maintain', cardio: 'Mixed', womenContext: '', extra: ''
};
const focusOptions: Record<Category,string[]> = {
  sport: ['Boxing','MMA','Brazilian jiu-jitsu','Wrestling','Kickboxing','Padel','Tennis','Football','Basketball','Running','Triathlon','Karting','Swimming','Cycling'],
  physique: ['Muscle gain','Fat loss','Strength','Hypertrophy','Powerlifting','Athletic physique'],
  women: ['General fitness','Strength','Muscle gain','Fat loss','Glutes & lower body','Mobility','Post-pregnancy return'],
  general: ['General fitness','Mobility','Posture','Core strength','Healthy ageing','Low-impact fitness']
};
const quickRequests: Record<Mode,string[]> = {
  plan: ['Balanced programme','Build strength','Build muscle','Improve conditioning','Improve sport performance','Fat loss'],
  checkin: ['Completed all sessions','Missed some sessions','Low energy this week','Muscles stayed sore','Ready to progress'],
  swap: ['No equipment available','Exercise feels uncomfortable','Exercise is too difficult','Need an easier alternative'],
  explain: ['How do I build muscle?','How do I improve recovery?','How much cardio should I do?','How do I improve strength?']
};
const categoryLabels: Record<Category,string> = {
  sport: 'Sport performance', physique: 'Physique & strength',
  women: "Women's fitness", general: 'General health & mobility'
};
const modes: {id:Mode;label:string;icon:any;hint:string}[] = [
  {id:'plan',label:'Build a plan',icon:ClipboardList,hint:'A complete plan built around your sport, goal and schedule.'},
  {id:'checkin',label:'Weekly check-in',icon:Activity,hint:'Adjust training based on your last week, recovery and performance.'},
  {id:'swap',label:'Swap an exercise',icon:RefreshCw,hint:'Replace a movement while keeping the same training purpose.'},
  {id:'explain',label:'Ask the coach',icon:MessageCircle,hint:'Get a clear explanation about training, recovery or nutrition.'}
];

function linkify(text: string) {
  return text.split(/(https?:\/\/[^\s)]+)/g).map((part, i) =>
    /^https?:\/\//.test(part) ? <a key={i} href={part} target="_blank" rel="noreferrer">{part}</a> : part
  );
}

export default function Coach() {
  const [section,setSection] = useState<CoachSection>('dashboard');
  const [profile,setProfile] = useState<CoachProfile>(initialProfile);
  const [mode,setMode] = useState<Mode>('plan');
  const [messages,setMessages] = useState<Message[]>([]);
  const [answer,setAnswer] = useState('');
  const [request,setRequest] = useState('Balanced programme');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [access,setAccess] = useState<'checking'|'allowed'|'locked'>('checking');
  const [userId,setUserId] = useState('');
  const [saved,setSaved] = useState(false);
  const [savedPlan,setSavedPlan] = useState(false);
  const [planText,setPlanText] = useState('');
  const [anatomyTab,setAnatomyTab] = useState<'muscles'|'terms'>('muscles');
  const [anatomyQuery,setAnatomyQuery] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { if(active) setAccess('locked'); return; }
      const {data: roles} = await supabase.from('user_roles').select('role').eq('user_id',user.id);
      const entitled = (roles||[]).some((r:any)=>['admin','manager','super_admin'].includes(r.role));
      if (!active) return;
      setUserId(user.id);
      setAccess(entitled?'allowed':'locked');
      if (!entitled) return;
      const [{data: fitness},{data: plan}] = await Promise.all([
        supabase.from('customer_fitness_profiles').select('*').eq('customer_id',user.id).maybeSingle(),
        supabase.from('macro_training_plans').select('payload').eq('user_id',user.id).maybeSingle()
      ]);
      if (!active) return;
      if (fitness) setProfile(p=>({...p,
        category: fitness.training_profile==='ladies'?'women':p.category,
        focus: (fitness.sports||[])[0] || fitness.fitness_goal || p.focus,
        level: normalizeLevel(fitness.experience_level), days: fitness.sessions_per_week ?? p.days,
        minutes: fitness.session_minutes ?? p.minutes,
        equipment: (fitness.equipment||[]).join(', ') || p.equipment,
        injuries: fitness.limitations || '', weight: fitness.weight_kg ? String(fitness.weight_kg) : '',
        height: fitness.height_cm ? String(fitness.height_cm) : '',
        sex: fitness.sex_for_calculation==='male'?'Male':fitness.sex_for_calculation==='female'?'Female':'Prefer not to say'
      }));
      if (plan?.payload?.plan) { setPlanText(plan.payload.plan); setProfile(p=>({...p,...(plan.payload.profile||{}),level:normalizeLevel(plan.payload.profile?.level ?? p.level)})); setAnswer(plan.payload.latestResponse || plan.payload.plan); setMessages(Array.isArray(plan.payload.messages)?plan.payload.messages:[]); setSavedPlan(true); }
    };
    void load().catch(()=>{if(active)setError('We could not load your coaching access. Refresh and try again.');});
    return ()=>{active=false;};
  },[]);

  const update = (key:keyof CoachProfile,value:string|number) => setProfile(p=>({...p,[key]:value}));

  const termResults = searchTrainingTerms(anatomyQuery);

  const persistProfile = async () => {
    if (!userId) return;
    const goal = /fat|cut|lose/i.test(profile.focus+' '+profile.mealGoal) ? 'lose_fat'
      : /muscle|bulk|gain/i.test(profile.focus+' '+profile.mealGoal) ? 'build_muscle'
      : /sport|performance|race|fight|run|tennis|padel|kart/i.test(profile.focus) ? 'improve_performance' : 'maintain';
    const sex = profile.sex==='Male'?'male':profile.sex==='Female'?'female':'prefer_not_to_say';
    const row = {
      customer_id:userId, sex_for_calculation:sex,
      height_cm:profile.height?Number(profile.height):null, weight_kg:profile.weight?Number(profile.weight):null,
      fitness_goal:goal, sports:profile.category==='sport'&&profile.focus?[profile.focus]:[],
      sessions_per_week:profile.days, session_minutes:profile.minutes,
      experience_level:profile.level,
      equipment:profile.equipment.split(',').map(x=>x.trim()).filter(Boolean),
      limitations:profile.injuries || null, training_profile:profile.category==='women'?'ladies':'standard',
      cardio_type:({'Mixed':'mixed','Incline walk':'incline_walk','Steady cardio':'steady','Intervals':'intervals','Cycling':'cycling','Swimming':'swimming','Sport practice':'sport'} as Record<string,string>)[profile.cardio] || 'mixed', updated_at:new Date().toISOString()
    };
    const {error:e} = await supabase.from('customer_fitness_profiles').upsert(row,{onConflict:'customer_id'});
    if (e) throw e;
  };

  const send = async (override?: string) => {
    const prompt = (override ?? request).trim();
    if (mode!=='plan' && !prompt) { setError('Choose an option first.'); return; }
    if (mode==='plan' && !profile.focus.trim()) { setError('Add your sport or main goal so the coach can build the right plan.'); return; }
    setBusy(true); setError(''); setSaved(false);
    try {
      await persistProfile();
      const data = { answer: generateCoachResponse(profile, mode, prompt) };
      const userMessage = prompt || 'Build my personalized plan using the profile above.';
      const next = [...messages,{role:'user' as const,content:userMessage},{role:'assistant' as const,content:data.answer}];
      setMessages(next); setAnswer(data.answer); setRequest('');
      const planToKeep = mode==='plan' ? data.answer : (planText || data.answer);
      setPlanText(planToKeep);
      const {error:saveError} = await supabase.from('macro_training_plans').upsert({
        user_id:userId,payload:{profile,plan:planToKeep,latestResponse:data.answer,lastMode:mode,messages:next.slice(-12),updated_at:new Date().toISOString()}
      },{onConflict:'user_id'});
      if (saveError) throw saveError;
      setSavedPlan(true); setSaved(true);
    } catch (e:any) {
      setError(e?.message || 'Something went wrong. Please try again.');
    } finally { setBusy(false); }
  };

  if (access==='checking') return <div className="coach-loading"><div className="coach-orb"><Sparkles/></div><b>Checking your MACROS access…</b></div>;
  if (access==='locked') return <section className="coach-gate">
    <div className="coach-orb"><ShieldCheck size={27}/></div>
    <span className="coach-kicker">MACROS COACH</span><h2>Your coaching space</h2>
    <p>MACROS Coach is restricted to authorized MACROS admin and manager accounts. Sign in with an approved account to continue.</p>
    <a className="primary-btn" href="../account.html">View your MACROS account <ArrowRight size={16}/></a>
  </section>;

  return <div className="coach-page">
    <header className="coach-simple-header"><h2>MACROS Coach</h2></header>
    <nav className="coach-section-nav" aria-label="MACROS Coach sections">
      {([
        ['dashboard','Dashboard'],['focus','Training focus'],['builder','Build programme'],
        ['anatomy','Anatomy'],['methods','Methods'],
        ['tests','Fitness tests'],['progress','Progress'],['recovery','Recovery'],['nutrition','Nutrition']
      ] as [CoachSection,string][]).map(([id,label])=><button type="button" key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}
    </nav>
    {section==='dashboard'&&<CoachPerformance userId={userId} initialTab="overview" hideTabs />}
    {section==='focus'&&<TrainingVisuals onSelect={({category,focus})=>{update('category',category);update('focus',focus);setMode('plan');setError('');setSection('builder');}} />}

    {section==='anatomy'&&<section className="coach-anatomy">
      <div className="coach-anatomy-head">
        <div><span className="coach-kicker">MACROS KNOWLEDGE BASE</span><h3><BookOpen size={19}/> Muscle anatomy & training terms <span lang="ar">| تشريح العضلات</span></h3>
          <p>Explore the muscles used in training, their functions and the language coaches use.</p></div>
        <span className="coach-anatomy-count">25+ muscle groups · 30+ terms</span>
      </div>
      <div className="coach-anatomy-tools">
        <div className="coach-anatomy-tabs">
          <button type="button" className={anatomyTab==='muscles'?'active':''} onClick={()=>{setAnatomyTab('muscles');setAnatomyQuery('');}}>Muscle groups</button>
          <button type="button" className={anatomyTab==='terms'?'active':''} onClick={()=>{setAnatomyTab('terms');setAnatomyQuery('');}}>Training terminology</button>
        </div>
        {anatomyTab==='terms' &&         <label className="coach-anatomy-search"><Search size={16}/><input value={anatomyQuery} onChange={e=>setAnatomyQuery(e.target.value)} placeholder="Search term, definition or Arabic translation…"/></label>}
      </div>
      {anatomyTab==='muscles' ? <MuscleMap /> : <div className="coach-terms-list">
        {termResults.map(term=><article className="coach-term-row" key={term.term}><div><b>{term.term}</b><span>{term.arabic}</span></div><p>{term.meaning}</p><small>Example: {term.example}</small></article>)}
        {!termResults.length&&<p className="coach-anatomy-empty">No match. Try ROM, RIR, RPE, hypertrophy, eccentric or isometric.</p>}
      </div>}
    </section>}

    {section==='methods'&&<TrainingMethods />}
    {section==='tests'&&<CoachPerformance userId={userId} initialTab="assessment" hideTabs />}
    {section==='progress'&&<CoachPerformance userId={userId} initialTab="progress" hideTabs />}
    {section==='recovery'&&<CoachPerformance userId={userId} initialTab="recovery" hideTabs />}
    {section==='nutrition'&&<CoachPerformance userId={userId} initialTab="nutrition" hideTabs />}

    {section==='builder'&&<>
      <section className="coach-panel coach-simple-builder">
        <h3>Build your programme</h3>
        <div className="coach-field-group">
          <label>Training type</label>
          <select className="coach-input" value={profile.category} onChange={e=>update('category',e.target.value)}>
            <option value="sport">Sport</option><option value="physique">Strength & physique</option>
            <option value="general">General fitness</option><option value="women">Women's fitness</option>
          </select>
        </div>
        <div className="coach-field-group">
          <label>{profile.category==='sport'?'Choose your sport':'Choose your goal'}</label>
          <select className="coach-input" value={profile.focus} onChange={e=>update('focus',e.target.value)}>
            <option value="">Select</option>
            {focusOptions[profile.category].map(option=><option key={option} value={option}>{option}</option>)}
          </select>
        </div>
        <div className="coach-field-grid">
          <div className="coach-field-group"><label>Level</label><select className="coach-input" value={profile.level} onChange={e=>update('level',e.target.value)}><option value="beginner">Beginner</option><option value="advanced">Advanced</option></select></div>
          <div className="coach-field-group"><label>Days per week</label><select className="coach-input" value={profile.days} onChange={e=>update('days',Number(e.target.value))}>{[2,3,4,5,6,7].map(n=><option key={n} value={n}>{n}</option>)}</select></div>
        </div>
        <div className="coach-field-group"><label>Equipment</label><select className="coach-input" value={profile.equipment} onChange={e=>update('equipment',e.target.value)}><option>Full gym</option><option>Home basics</option><option>Bodyweight only</option><option>Resistance bands</option><option>Outdoors</option></select></div>
        <button className="primary-btn coach-submit coach-simple-submit" disabled={busy} onClick={()=>{setMode('plan');setRequest('Balanced programme');void send('Balanced programme');}}>
          {busy?'Building…':'Build my programme'}
        </button>
        {error&&<div className="coach-error">{error}</div>}
      </section>
        {(answer||messages.length>0)&&<section className="coach-result">
      <div className="coach-result-head"><div><span className="coach-kicker">YOUR COACHING NOTES</span><h3>{savedPlan?'Your current programme':'Coach response'}</h3></div><div className="coach-result-status">{saved?<><CheckCircle2 size={15}/> Saved to your account</>:savedPlan?'Saved programme':'Latest response'}</div></div>
      <div className="coach-answer">{linkify(answer)}</div>
      
    </section>}
    </>}

  </div>;
}
