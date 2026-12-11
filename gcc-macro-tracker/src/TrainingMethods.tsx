import { useMemo, useState } from 'react';
import { BookOpen, ChevronDown, Search } from 'lucide-react';

type Group = 'Strength' | 'Cardio' | 'Endurance sports' | 'Athletic development';
type Method = { name: string; group: Group; summary: string; application: string; };

const METHODS: Method[] = [
  {name:'FST-7',group:'Strength',summary:'A hypertrophy approach pairing conventional working sets with a seven-set finisher.',application:'Use selectively for a target muscle when recovery and training age support the extra volume. Short rests are commonly used; stop before technique deteriorates.'},
  {name:'Y3T',group:'Strength',summary:'A three-week rotation of heavy, moderate and high-repetition training stimuli.',application:'Rotate loading emphasis across weeks, then adjust volume and effort to recovery. It is not a requirement to train every set to failure.'},
  {name:'Blood & Guts style high-intensity training',group:'Strength',summary:'Low-volume training built around a small number of very hard working sets.',application:'Use thorough warm-ups, controlled repetitions and progressive overload. Failure is optional and should not be forced on risky lifts.'},
  {name:'Push / Pull / Legs',group:'Strength',summary:'A split organizing sessions around pushing, pulling and lower-body movement patterns.',application:'Can be arranged across three, four or six days. Set weekly volume and frequency around the athlete’s schedule and recovery.'},
  {name:'Linear periodization',group:'Strength',summary:'Training emphasis progresses from higher volume and lower intensity toward lower volume and higher intensity.',application:'Useful for planned strength development and predictable competition preparation.'},
  {name:'Daily undulating periodization',group:'Strength',summary:'Training variables change across sessions within the same week.',application:'Rotate heavy, moderate and volume sessions while keeping the main lift practice consistent.'},
  {name:'Block periodization',group:'Strength',summary:'Training is organized into focused accumulation, intensification and realization phases.',application:'Emphasize one main adaptation at a time and transition phases according to the event calendar.'},
  {name:'Conjugate method',group:'Strength',summary:'Multiple strength qualities are developed in parallel using rotating main movements and targeted accessories.',application:'Manage exercise rotation and total fatigue; use variations to address specific weak points rather than changing everything randomly.'},
  {name:'5/3/1 principles',group:'Strength',summary:'A training-max-based progression for steady strength development.',application:'Use a conservative training max, planned loading waves and assistance work that supports rather than overwhelms the main lifts.'},
  {name:'Sheiko-style powerlifting',group:'Strength',summary:'High-practice powerlifting programming with planned squat, bench and deadlift volume.',application:'Use carefully calibrated percentages, technical repetition quality and individualized volume. It requires appropriate training history and fatigue monitoring.'},
  {name:'RPE / RIR autoregulation',group:'Strength',summary:'Adjust load and effort using perceived exertion or repetitions in reserve.',application:'Use the day’s readiness and completed reps to make small load adjustments. Avoid turning every session into a maximum test.'},
  {name:'Olympic weightlifting progressions',group:'Strength',summary:'Technique-led development of the snatch, clean and jerk, plus pulls, squats and positional strength.',application:'Prioritize movement quality, appropriate progressions and coaching supervision before increasing load or complexity.'},
  {name:'Strongman event training',group:'Strength',summary:'Event-specific strength and work capacity using carries, loading, pulling and pushing tasks.',application:'Progress event exposure gradually and manage grip, trunk and spinal loading alongside conventional strength work.'},
  {name:'Calisthenics progressions',group:'Strength',summary:'Bodyweight strength and skill development through scalable leverage and assistance.',application:'Progress range, control, leverage and then external load. Build skills such as pull-ups, dips and handstands in suitable stages.'},
  {name:'LISS',group:'Cardio',summary:'Low-intensity steady-state cardio performed continuously.',application:'Use walking, easy cycling or swimming to add manageable aerobic work and support general fitness.'},
  {name:'MISS',group:'Cardio',summary:'Continuous moderate-intensity cardio at a sustainable but purposeful effort.',application:'Use steady running, cycling or rowing when the athlete can maintain even pacing without excessive fatigue.'},
  {name:'Zone 2',group:'Cardio',summary:'Controlled aerobic work at a conversational intensity.',application:'Build duration gradually using the talk test, heart rate or perceived effort. It should feel sustainable, not like a race.'},
  {name:'HIIT',group:'Cardio',summary:'Repeated hard intervals separated by planned recovery.',application:'Choose work and rest periods that preserve repeatable quality. Keep frequency appropriate to the athlete’s other training.'},
  {name:'Sprint interval training (SIT)',group:'Cardio',summary:'Very short, near-maximal efforts with substantial recovery.',application:'Reserve for athletes with an adequate base and appropriate sprint preparation. Recover sufficiently to maintain speed and mechanics.'},
  {name:'Tempo and threshold training',group:'Cardio',summary:'Sustained or broken efforts around a challenging but controlled threshold intensity.',application:'Use to improve sustainable pace. Progress duration before raising intensity.'},
  {name:'Fartlek',group:'Cardio',summary:'Unstructured or lightly structured changes of pace within continuous exercise.',application:'Alternate relaxed and faster segments by time, distance or landmarks while retaining control.'},
  {name:'VO₂ max intervals',group:'Cardio',summary:'Hard aerobic intervals designed to challenge maximal oxygen uptake.',application:'Use sparingly, with appropriate work duration and recovery. Build an aerobic base first.'},
  {name:'Repeated sprint ability',group:'Cardio',summary:'Repeated short sprints with incomplete recovery.',application:'Useful for intermittent team and court sports. Track sprint quality and stop when output falls substantially.'},
  {name:'Tabata format',group:'Cardio',summary:'A specific interval format of 20 seconds work and 10 seconds recovery for eight rounds.',application:'The format is demanding; choose suitable movements and do not assume every Tabata session is appropriate for every athlete.'},
  {name:'EMOM',group:'Cardio',summary:'A prescribed amount of work begins at the start of each minute.',application:'Keep each work bout short enough to leave recovery within the minute. Scale repetitions to maintain consistent quality.'},
  {name:'AMRAP',group:'Cardio',summary:'Complete as many quality rounds or repetitions as possible within a fixed time.',application:'Use controlled pacing and movement standards. Do not sacrifice technique to chase a score.'},
  {name:'Chipper circuits',group:'Cardio',summary:'A longer sequence of exercises or repetitions completed in order.',application:'Balance movement patterns and scale total work to the athlete’s experience and available recovery.'},
  {name:'CrossFit mixed-modal WODs',group:'Cardio',summary:'Structured workouts combining strength, gymnastics skills and conditioning.',application:'Balance movement patterns across the week, scale technical movements, and control intensity so the programme develops fitness rather than repeating maximal fatigue.'},
  {name:'Aerobic intervals',group:'Cardio',summary:'Repeatable intervals performed at a controlled aerobic intensity with planned recovery.',application:'Use consistent pace or power and progress total quality work gradually.'},
  {name:'Hill repeats',group:'Cardio',summary:'Uphill running or cycling efforts with an easy return or planned rest.',application:'Start with short controlled repetitions, maintain mechanics and increase total work only when the athlete is adapting well.'},
  {name:'80/20 polarized endurance',group:'Endurance sports',summary:'Most endurance training is easy, with a smaller share of deliberately hard work.',application:'Protect easy sessions from drifting too hard and place quality sessions where the athlete can complete them well.'},
  {name:'Pyramidal endurance training',group:'Endurance sports',summary:'Training volume is greatest at low intensity, less at moderate intensity and least at high intensity.',application:'A practical structure for building endurance while retaining controlled threshold and faster work.'},
  {name:'Critical Swim Speed (CSS)',group:'Endurance sports',summary:'A swim pace reference used to prescribe repeatable training intervals.',application:'Use consistent swim testing and technique-aware intervals; pace targets should be updated as performance changes.'},
  {name:'Sweet spot cycling',group:'Endurance sports',summary:'Sustained cycling work below threshold at a challenging, controlled intensity.',application:'Use measured power or perceived effort, and balance it with easy rides and recovery.'},
  {name:'Brick training',group:'Endurance sports',summary:'A bike session followed immediately by a run, or another discipline combination.',application:'Begin with short transition runs and build gradually. The purpose is to adapt to discipline changes, not to make every brick maximal.'},
  {name:'Triathlon race-specific periodization',group:'Endurance sports',summary:'A season structure moving from aerobic foundation to build, race-specific preparation, taper and recovery.',application:'Coordinate swim, bike and run loads, include transitions and race-pace practice, and taper before the event.'},
  {name:'Race-specific simulation',group:'Endurance sports',summary:'Controlled rehearsal of event pacing, transitions, fueling and equipment.',application:'Simulate only the portions needed to validate race strategy. Avoid frequent full-distance rehearsals that create excessive fatigue.'},
  {name:'Tapering',group:'Endurance sports',summary:'A planned reduction in training volume before competition while retaining selected intensity.',application:'Individualize taper length to event distance, training load and athlete response. Arrive rested rather than trying to gain fitness at the last minute.'},
  {name:'Plyometrics',group:'Athletic development',summary:'Jumping, hopping and throwing exercises that develop rapid force production.',application:'Teach landing and deceleration first. Use low volumes and full recovery; progress only when contacts remain controlled.'},
  {name:'Speed and agility development',group:'Athletic development',summary:'Acceleration, deceleration, change of direction and reactive movement training.',application:'Perform speed work while fresh. Progress from planned drills to reactive tasks and manage high-speed exposure.'},
  {name:'Mobility and flexibility',group:'Athletic development',summary:'Active joint control, dynamic mobility and appropriately selected static flexibility work.',application:'Match the method to the limitation and sport demand. Avoid forcing painful ranges.'},
  {name:'Energy-system development',group:'Athletic development',summary:'Training targeted toward phosphagen, anaerobic glycolytic and aerobic contributions.',application:'Match interval duration and recovery to the intended demand. All energy systems contribute; emphasis changes with effort and duration.'}
];

const GROUPS: Group[] = ['Strength','Cardio','Endurance sports','Athletic development'];

export default function TrainingMethods() {
  const [group,setGroup] = useState<Group>('Strength');
  const [query,setQuery] = useState('');
  const [expanded,setExpanded] = useState<string>('');
  const results = useMemo(() => METHODS.filter(m => m.group===group && (m.name+' '+m.summary+' '+m.application).toLowerCase().includes(query.toLowerCase())),[group,query]);
  return <section className="coach-method-library">
    <div className="coach-method-heading"><div><span className="coach-kicker">MACROS TRAINING KNOWLEDGE BASE</span><h3><BookOpen size={19}/> Training methods & systems</h3><p>Structured methods used by the local MACROS programming rules. The coach selects and scales training according to your Beginner or Advanced level.</p></div><span className="coach-method-count">{METHODS.length} methods</span></div>
    <div className="coach-method-controls">
      <div className="coach-method-tabs">{GROUPS.map(g=><button type="button" key={g} className={group===g?'active':''} onClick={()=>{setGroup(g);setExpanded('');}}>{g}</button>)}</div>
      <label className="coach-method-search"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search methods…"/></label>
    </div>
    <div className="coach-method-grid">{results.map(m=><article className="coach-method-card" key={m.name}>
      <button type="button" className="coach-method-toggle" onClick={()=>setExpanded(expanded===m.name?'':m.name)} aria-expanded={expanded===m.name}><span><b>{m.name}</b><small>{m.summary}</small></span><ChevronDown size={17}/></button>
      {expanded===m.name&&<p>{m.application}</p>}
    </article>)}
    {!results.length&&<p className="coach-anatomy-empty">No matching methods. Try a different search.</p>}</div>
  </section>;
}
