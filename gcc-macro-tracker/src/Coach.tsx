import { useEffect, useState } from 'react';
import { Activity, ArrowRight, BookOpen, CheckCircle2, ClipboardList, Dumbbell, HeartPulse, MessageCircle, RefreshCw, Search, ShieldCheck, Sparkles, Target, WandSparkles } from 'lucide-react';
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
  const [request,setRequest] = useState('');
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
    if (mode!=='plan' && !prompt) { setError(mode==='checkin'?'Add a short report of your last week first.':'Tell the coach what you need help with.'); return; }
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
    <section className="coach-hero">
      <div className="coach-hero-copy">
        <span className="coach-kicker"><span className="coach-live-dot"/> PERSONAL COACHING</span>
        <h2>Train with a plan.<br/><em>Progress with purpose.</em></h2>
        <p>A coaching team that adapts to your sport, physique goal, experience, schedule and recovery—not a one-size-fits-all routine.</p>
        <div className="coach-hero-tags"><span><Target size={14}/> Individual plan</span><span><HeartPulse size={14}/> Recovery-aware</span><span><WandSparkles size={14}/> MACROS coaching system</span></div>
      </div>
      <div className="coach-hero-art"><div className="coach-orbit orbit-one"/><div className="coach-orbit orbit-two"/><div className="coach-athlete-icon"><Dumbbell size={48}/></div><span className="orbit-chip chip-top">YOUR GOAL</span><span className="orbit-chip chip-bottom">YOUR PACE</span></div>
    </section>

    <nav className="coach-section-nav" aria-label="MACROS Coach sections">
      {([
        ['dashboard','Dashboard'],['focus','Training focus'],['builder','Programme builder'],
        ['anatomy','Anatomy & exercises'],['methods','Training methods'],
        ['tests','Fitness tests'],['progress','Progress'],['recovery','Recovery'],['nutrition','Nutrition']
      ] as [CoachSection,string][]).map(([id,label])=><button type="button" key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}
    </nav>
    {section==='dashboard'&&<CoachPerformance userId={userId} initialTab="overview" hideTabs />}
    {section==='focus'&&<TrainingVisuals onSelect={({category,focus})=>{update('category',category);update('focus',focus);setMode('plan');setError('');setSection('builder');}} />}

    {section==='builder'&&<>
    <div className="coach-mode-row">{modes.map(m=>{const Icon=m.icon;return <button key={m.id} className={mode===m.id?'coach-mode active':'coach-mode'} onClick={()=>{setMode(m.id);setError('');}}><Icon size={17}/><span>{m.label}</span></button>;})}</div>
    <p className="coach-mode-hint">{modes.find(m=>m.id===mode)?.hint}</p>
    </>}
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
    <div className="coach-workspace">
      <section className="coach-panel coach-intake">
        <div className="coach-panel-heading"><div><span className="coach-kicker">YOUR PROFILE</span><h3>Let's build around you</h3></div><span className="coach-step">01 / 02</span></div>
        <div className="coach-field-group"><label>What are we working on?</label><div className="coach-category-grid">
          {(['sport','physique','women','general'] as Category[]).map(c=><button type="button" key={c} className={profile.category===c?'coach-category selected':'coach-category'} onClick={()=>update('category',c)}><span>{c==='sport'?'⚡':c==='physique'?'🏋️':c==='women'?'✦':'🧘'}</span><b>{categoryLabels[c]}</b></button>)}
        </div></div>
        <div className="coach-field-group"><label>{profile.category==='sport'?'Sport':profile.category==='physique'?'Physique or strength goal':profile.category==='women'?'Main fitness focus':'Health or mobility focus'}</label><input className="coach-input" value={profile.focus} onChange={e=>update('focus',e.target.value)} placeholder={profile.category==='sport'?'e.g. Boxing, BJJ, padel, karting, running':profile.category==='physique'?'e.g. Fat loss, muscle gain, strength, V-taper':profile.category==='women'?'e.g. Glutes, strength, toning, athletic fitness':'e.g. Mobility, posture, back-friendly strength'}/></div>
        <div className="coach-field-grid">
          <div className="coach-field-group"><label>Experience level</label><select className="coach-input" value={profile.level} onChange={e=>update('level',e.target.value)}><option value="beginner">Beginner</option><option value="advanced">Advanced</option></select></div>
          <div className="coach-field-group"><label>Sessions per week</label><select className="coach-input" value={profile.days} onChange={e=>update('days',Number(e.target.value))}>{[1,2,3,4,5,6,7].map(n=><option key={n} value={n}>{n} days</option>)}</select></div>
          <div className="coach-field-group"><label>Minutes per session</label><select className="coach-input" value={profile.minutes} onChange={e=>update('minutes',Number(e.target.value))}>{[20,30,40,45,60,75,90,120].map(n=><option key={n} value={n}>{n} min</option>)}</select></div>
          <div className="coach-field-group"><label>Equipment</label><select className="coach-input" value={profile.equipment} onChange={e=>update('equipment',e.target.value)}><option>Full gym</option><option>Home basics</option><option>Bodyweight only</option><option>Resistance bands</option><option>Outdoors</option><option>Full gym, outdoors</option></select></div>
        </div>
        <div className="coach-field-group"><label>Injuries, pain or limitations <small>Optional but important</small></label><textarea className="coach-input coach-textarea" value={profile.injuries} onChange={e=>update('injuries',e.target.value)} placeholder="Tell us what hurts, what movements to avoid, or write 'none'."/></div>
        <details className="coach-optional"><summary>More details for a more precise plan</summary><div className="coach-field-grid">
          <div className="coach-field-group"><label>Age</label><input className="coach-input" type="number" min="13" max="100" value={profile.age} onChange={e=>update('age',e.target.value)} placeholder="Optional"/></div>
          <div className="coach-field-group"><label>Weight (kg)</label><input className="coach-input" type="number" min="25" max="350" value={profile.weight} onChange={e=>update('weight',e.target.value)} placeholder="Optional"/></div>
          <div className="coach-field-group"><label>Height (cm)</label><input className="coach-input" type="number" min="100" max="250" value={profile.height} onChange={e=>update('height',e.target.value)} placeholder="Optional"/></div>
          <div className="coach-field-group"><label>Sex (optional)</label><select className="coach-input" value={profile.sex} onChange={e=>update('sex',e.target.value)}><option>Prefer not to say</option><option>Male</option><option>Female</option></select></div>
          <div className="coach-field-group"><label>Meal goal</label><select className="coach-input" value={profile.mealGoal} onChange={e=>update('mealGoal',e.target.value)}><option>Maintain</option><option>Fat loss</option><option>Build muscle</option><option>Performance</option></select></div>
          <div className="coach-field-group"><label>Cardio preference</label><select className="coach-input" value={profile.cardio} onChange={e=>update('cardio',e.target.value)}><option>Mixed</option><option>Incline walk</option><option>Steady cardio</option><option>Intervals</option><option>Cycling</option><option>Swimming</option><option>Sport practice</option></select></div>
          {profile.category==='women'&&<div className="coach-field-group" style={{gridColumn:'1 / -1'}}><label>Women's training context <small>Optional · share only if you want it considered</small></label><textarea className="coach-input coach-textarea" value={profile.womenContext} onChange={e=>update('womenContext',e.target.value)} placeholder="Cycle-related symptoms, pregnancy/postpartum status, menopause, or leave blank."/></div>}
        </div></details>
        <div className="coach-privacy"><ShieldCheck size={15}/> Health and body details are used only to tailor your coaching. Share only what you're comfortable sharing.</div>
      </section>

      <section className="coach-panel coach-request-panel">
        <div className="coach-panel-heading"><div><span className="coach-kicker">YOUR REQUEST</span><h3>{mode==='plan'?'Build your programme':mode==='checkin'?'How was last week?':mode==='swap'?'What needs changing?':'Ask anything'}</h3></div><span className="coach-step">02 / 02</span></div>
        <p className="coach-request-intro">{mode==='plan'?'Add any details that will help the coach make this plan genuinely yours.':mode==='checkin'?'Include sessions completed, soreness, energy, sleep, performance and weight trend if relevant.':mode==='swap'?'Name the exercise and explain whether it is painful, unavailable, disliked or too difficult.':'Ask about training, technique, recovery, cardio or nutrition.'}</p>
        <textarea className="coach-input coach-request-input" value={request} onChange={e=>setRequest(e.target.value)} placeholder={mode==='plan'?'What matters most? Upcoming competition, weak points, preferred training style, days you practise your sport…':mode==='checkin'?'I completed 3 of 4 sessions. Energy was good, but my legs stayed sore…':mode==='swap'?'Replace barbell back squats: I only have dumbbells and the movement bothers my knee…':'How should I balance cardio with strength training?'} />
        <div className="coach-action-row"><button className="primary-btn coach-submit" disabled={busy} onClick={()=>void send()}>{busy?<><span className="coach-spinner"/> Building your programme…</>:<><Sparkles size={16}/>{mode==='plan'?'Build my plan':mode==='checkin'?'Review my week':mode==='swap'?'Find my replacement':'Ask MACROS Coach'}</>}</button><span className="coach-powered">Generated from MACROS coaching data</span></div>
        {error&&<div className="coach-error">{error}</div>}
        <div className="coach-safety-mini"><ShieldCheck size={16}/><span>Coaching adapts around injuries, medical conditions and recovery. It does not diagnose or replace a qualified professional.</span></div>
      </section>
    </div>

    {(answer||messages.length>0)&&<section className="coach-result">
      <div className="coach-result-head"><div><span className="coach-kicker">YOUR COACHING NOTES</span><h3>{savedPlan?'Your current programme':'Coach response'}</h3></div><div className="coach-result-status">{saved?<><CheckCircle2 size={15}/> Saved to your account</>:savedPlan?'Saved programme':'Latest response'}</div></div>
      <div className="coach-answer">{linkify(answer)}</div>
      <div className="coach-followup"><label>Continue with your coach</label><div className="coach-followup-row"><input className="coach-input" value={profile.extra} onChange={e=>update('extra',e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!busy){void send(profile.extra);update('extra','');}}} placeholder="Ask for a change, more detail or a clarification…"/><button className="primary-btn" disabled={busy||!profile.extra.trim()} onClick={()=>{void send(profile.extra);update('extra','');}}><ArrowRight size={17}/></button></div></div>
    </section>}
    </>}
    <div className="coach-meals-link"><div className="coach-meal-icon"><Activity size={21}/></div><div><b>Training and nutrition work together.</b><p>Align your training-day meals, protein and recovery with the MACROS menu.</p></div><a href="../menu.html">Explore MACROS meals <ArrowRight size={15}/></a></div>
    <p className="coach-disclaimer">This plan is general guidance, not medical advice. Stop if you feel sharp pain, dizziness, or chest discomfort, and consult a professional if unsure.</p>
  </div>;
}
