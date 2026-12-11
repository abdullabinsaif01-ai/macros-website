import { useMemo, useState } from 'react';
import { MUSCLE_ANATOMY, type MuscleEntry } from './lib/coach-anatomy';

type View = 'front' | 'back';
type Point = { id: string; x: number; y: number; label: string };

const POINTS: Record<View, Point[]> = {
  front: [
    {id:'deltoids',x:29,y:23,label:'Deltoids'}, {id:'deltoids',x:71,y:23,label:'Deltoids'},
    {id:'pectoralis-major',x:39,y:29,label:'Chest'}, {id:'pectoralis-major',x:61,y:29,label:'Chest'}, {id:'pectoralis-minor',x:50,y:32,label:'Pectoralis minor'},
    {id:'biceps-brachii',x:24,y:35,label:'Biceps'}, {id:'biceps-brachii',x:76,y:35,label:'Biceps'},
    {id:'forearm-flexors-extensors',x:19,y:45,label:'Forearms'}, {id:'forearm-flexors-extensors',x:81,y:45,label:'Forearms'},
    {id:'rectus-abdominis',x:50,y:43,label:'Abs'}, {id:'obliques',x:37,y:44,label:'Obliques'}, {id:'obliques',x:63,y:44,label:'Obliques'},
    {id:'diaphragm',x:50,y:36,label:'Diaphragm'}, {id:'transverse-abdominis',x:50,y:48,label:'Deep core'},
    {id:'hip-flexors',x:40,y:54,label:'Hip flexors'}, {id:'hip-flexors',x:60,y:54,label:'Hip flexors'},
    {id:'adductors',x:47,y:62,label:'Adductors'}, {id:'adductors',x:53,y:62,label:'Adductors'},
    {id:'quadriceps',x:39,y:68,label:'Quadriceps'}, {id:'quadriceps',x:61,y:68,label:'Quadriceps'},
    {id:'tibialis-anterior',x:40,y:85,label:'Shins'}, {id:'tibialis-anterior',x:60,y:85,label:'Shins'},
    {id:'gastrocnemius-soleus',x:44,y:91,label:'Calves'}, {id:'gastrocnemius-soleus',x:56,y:91,label:'Calves'}
  ],
  back: [
    {id:'neck-muscles',x:50,y:15,label:'Neck'}, {id:'trapezius',x:50,y:23,label:'Traps'},
    {id:'rotator-cuff',x:29,y:24,label:'Rotator cuff'}, {id:'rotator-cuff',x:71,y:24,label:'Rotator cuff'},
    {id:'deltoids',x:24,y:28,label:'Rear delts'}, {id:'deltoids',x:76,y:28,label:'Rear delts'},
    {id:'triceps-brachii',x:23,y:37,label:'Triceps'}, {id:'triceps-brachii',x:77,y:37,label:'Triceps'},
    {id:'rhomboids',x:50,y:31,label:'Rhomboids'}, {id:'latissimus-dorsi',x:37,y:37,label:'Lats'}, {id:'latissimus-dorsi',x:63,y:37,label:'Lats'},
    {id:'forearm-flexors-extensors',x:18,y:47,label:'Forearms'}, {id:'forearm-flexors-extensors',x:82,y:47,label:'Forearms'},
    {id:'erector-spinae',x:50,y:43,label:'Spinal erectors'}, {id:'multifidus',x:50,y:49,label:'Multifidus'},
    {id:'gluteus-medius-minimus',x:39,y:55,label:'Glute med'}, {id:'gluteus-medius-minimus',x:61,y:55,label:'Glute med'},
    {id:'gluteus-maximus',x:43,y:60,label:'Glute max'}, {id:'gluteus-maximus',x:57,y:60,label:'Glute max'},
    {id:'hamstrings',x:40,y:71,label:'Hamstrings'}, {id:'hamstrings',x:60,y:71,label:'Hamstrings'},
    {id:'gastrocnemius-soleus',x:43,y:87,label:'Calves'}, {id:'gastrocnemius-soleus',x:57,y:87,label:'Calves'}
  ]
};

function Figure({view,onSelect,selectedId}:{view:View;onSelect:(id:string)=>void;selectedId:string}) {
  const points=POINTS[view];
  return <div className="muscle-figure-wrap">
    <svg className="muscle-figure" viewBox="0 0 240 460" role="img" aria-label={view==='front'?'Front view of the human muscular system':'Back view of the human muscular system'}>
      <g fill="currentColor" opacity=".10" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
        <circle cx="120" cy="35" r="22"/>
        <path d="M101 60 Q88 64 79 74 L58 86 Q48 91 51 105 L67 166 Q70 174 78 170 L86 163 L88 190 Q88 204 91 218 L83 270 Q80 286 88 296 L96 298 L103 255 L109 218 L120 222 L131 218 L137 255 L144 298 L152 296 Q160 286 157 270 L149 218 Q152 204 152 190 L154 163 L162 170 Q170 174 173 166 L189 105 Q192 91 182 86 L161 74 Q152 64 139 60 Z"/>
        <path d="M81 80 Q69 82 65 96 L49 159 Q45 173 53 179 Q60 183 65 172 L89 113 Z"/>
        <path d="M159 80 Q171 82 175 96 L191 159 Q195 173 187 179 Q180 183 175 172 L151 113 Z"/>
        <path d="M94 292 Q82 296 83 313 L88 389 Q88 403 98 403 Q106 403 107 390 L111 319 L120 315 L129 319 L133 390 Q134 403 142 403 Q152 403 152 389 L157 313 Q158 296 146 292 L132 300 L120 304 L108 300 Z"/>
        <path d="M98 402 L94 438 Q94 448 106 448 L119 447 L120 414 L121 447 L134 448 Q146 448 146 438 L142 402 Z"/>
      </g>
      <g fill="#6B7FFF" opacity=".25" stroke="#6B7FFF" strokeWidth="1.2">
        {view==='front' ? <>
          <ellipse cx="92" cy="112" rx="19" ry="13"/><ellipse cx="148" cy="112" rx="19" ry="13"/>
          <ellipse cx="76" cy="119" rx="10" ry="13"/><ellipse cx="164" cy="119" rx="10" ry="13"/>
          <path d="M104 130 Q120 124 136 130 L134 187 Q120 197 106 187 Z"/>
          <ellipse cx="105" cy="220" rx="13" ry="18"/><ellipse cx="135" cy="220" rx="13" ry="18"/>
          <path d="M91 243 Q105 237 117 244 L113 293 L94 292 Z M123 244 Q135 237 149 243 L146 292 L127 293 Z"/>
          <ellipse cx="100" cy="355" rx="8" ry="27"/><ellipse cx="140" cy="355" rx="8" ry="27"/>
        </> : <>
          <path d="M90 88 Q120 70 150 88 L143 129 Q120 144 97 129 Z"/>
          <ellipse cx="91" cy="112" rx="18" ry="15"/><ellipse cx="149" cy="112" rx="18" ry="15"/>
          <path d="M91 133 Q104 125 115 137 L109 190 L87 177 Z M149 133 Q136 125 125 137 L131 190 L153 177 Z"/>
          <path d="M108 136 L132 136 L129 210 L111 210 Z"/>
          <ellipse cx="104" cy="236" rx="17" ry="17"/><ellipse cx="136" cy="236" rx="17" ry="17"/>
          <path d="M91 256 Q104 250 116 258 L112 302 L93 302 Z M124 258 Q136 250 149 256 L147 302 L128 302 Z"/>
          <ellipse cx="101" cy="354" rx="9" ry="26"/><ellipse cx="139" cy="354" rx="9" ry="26"/>
        </>}
      </g>
      <g fill="none" stroke="currentColor" opacity=".22" strokeWidth="1.2">
        <path d="M120 58 L120 214 M94 205 Q120 216 146 205 M98 294 Q120 307 142 294"/>
      </g>
    </svg>
    {points.map((point,index)=><button
      key={point.id+'-'+index}
      type="button"
      className={'muscle-hotspot'+(selectedId===point.id?' selected':'')}
      style={{left:point.x+'%',top:point.y+'%'}}
      title={point.label}
      aria-label={'Select '+point.label}
      onClick={()=>onSelect(point.id)}
    ><span/></button>)}
    <span className="muscle-view-label">{view==='front'?'ANTERIOR · FRONT':'POSTERIOR · BACK'}</span>
  </div>;
}

export default function MuscleMap() {
  const [view,setView]=useState<View>('front');
  const [selectedId,setSelectedId]=useState('pectoralis-major');
  const [query,setQuery]=useState('');
  const selected=useMemo(()=>MUSCLE_ANATOMY.find(m=>m.id===selectedId) || MUSCLE_ANATOMY[0],[selectedId]);
  const filtered=MUSCLE_ANATOMY.filter(m=>(m.name+' '+m.arabic+' '+m.region).toLowerCase().includes(query.toLowerCase()));
  const select=(id:string)=>setSelectedId(id);
  return <div className="muscle-map">
    <div className="muscle-map-toolbar">
      <div><b>Explore the human body</b><p>Choose a highlighted area to learn its anatomy.</p></div>
      <div className="muscle-view-switch">
        <button type="button" className={view==='front'?'active':''} onClick={()=>setView('front')}>Front</button>
        <button type="button" className={view==='back'?'active':''} onClick={()=>setView('back')}>Back</button>
      </div>
    </div>
    <div className="muscle-map-layout">
      <div className="muscle-figures">
        <Figure view={view} onSelect={select} selectedId={selectedId}/>
      </div>
      <article className="muscle-detail" aria-live="polite">
        <span className="coach-kicker">{selected.region}</span>
        <h4>{selected.name}</h4>
        <p className="muscle-detail-ar" dir="rtl">{selected.arabic}</p>
        <p>{selected.function}</p>
        <p className="muscle-detail-ar" dir="rtl">{selected.arabicFunction}</p>
        <div className="muscle-exercise-links"><b>Exercises that train it</b><div>{selected.commonExercises.map(ex=><span key={ex}>{ex}</span>)}</div></div>
      </article>
    </div>
    <div className="muscle-index">
      <label><span>Muscle index</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search muscles in English or Arabic…"/></label>
      <div className="muscle-index-list">
        {filtered.map((muscle:MuscleEntry)=><button key={muscle.id} type="button" className={selectedId===muscle.id?'active':''} onClick={()=>select(muscle.id)}><span>{muscle.name}</span><small dir="rtl">{muscle.arabic}</small></button>)}
        {!filtered.length&&<p>No matching muscles found.</p>}
      </div>
    </div>
  </div>;
}
