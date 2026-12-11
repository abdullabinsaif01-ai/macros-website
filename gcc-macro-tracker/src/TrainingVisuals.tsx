import { Activity, Dumbbell, HeartPulse, Target } from 'lucide-react';
import strength from './assets/coach-strength.svg';
import striking from './assets/coach-striking.svg';
import grappling from './assets/coach-grappling.svg';
import racket from './assets/coach-racket.svg';
import general from './assets/coach-general.svg';

type Selection = { category:'sport'|'physique'|'general'; focus:string; };
const photo = (id:string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;
const options:{title:string;sub:string;image:string;images?:string[];alt:string;category:Selection['category'];focus:string;tag:string}[]=[
 {title:'Strength & physique',sub:'Muscle, strength and body composition',image:photo('photo-1646072507379-c6c9dca7de0c'),alt:'Original illustration of an athlete training with a barbell',category:'physique',focus:'Strength and muscle development',tag:'STRENGTH'},
 {title:'Striking sports',sub:'Boxing, kickboxing and martial arts',image:photo('photo-1517438322307-e67111335449'),alt:'Original illustration of a striking athlete practising punches',category:'sport',focus:'Striking',tag:'COMBAT'},
 {title:'Grappling sports',sub:'Wrestling, BJJ, judo and MMA',image:'https://cdn.prod.website-files.com/67697e2bfe81913f856cf6ca/68d0f4c5bbdd4c9d8dc441de_yb4whnBOTNWRxmK_QoENgg.png',alt:'Original illustration of two athletes practising grappling',category:'sport',focus:'Grappling',tag:'GRAPPLING'},
 {title:'Triathlon & endurance',sub:'Swim, bike, run and race preparation',image:photo('photo-1530549387789-4c1017266635'),images:[photo('photo-1530549387789-4c1017266635'),photo('photo-1747933663734-e033973a5498'),photo('photo-1772475625548-7e90baff34e7')],alt:'Original illustration representing swimming, cycling and running',category:'sport',focus:'Triathlon',tag:'ENDURANCE'},
 {title:'Racket sports',sub:'Padel, tennis, squash and badminton',image:racket,alt:'Original illustration of a racket-sport athlete',category:'sport',focus:'Padel',tag:'COURT'},
 {title:'General fitness',sub:'Health, mobility and everyday fitness',image:general,alt:'Original illustration of an athlete performing general fitness training',category:'general',focus:'General health and mobility',tag:'WELLNESS'}
];
export default function TrainingVisuals({onSelect}:{onSelect:(selection:Selection)=>void}){
 return <section className="coach-visual-picks">
  <div className="coach-visual-head"><div><span className="coach-kicker">START WITH YOUR GOAL</span><h3>Choose your training direction</h3><p>Pick a starting point. MACROS Coach will tailor the plan to your level, schedule, equipment and recovery.</p></div><span className="coach-visual-note"><Target size={15}/> Two levels · Beginner or Advanced</span></div>
  <div className="coach-visual-grid">{options.map(item=><button type="button" className="coach-visual-card" key={item.title} onClick={()=>onSelect({category:item.category,focus:item.focus})}>
   <span className={item.images?"coach-visual-image coach-visual-triptych":"coach-visual-image"}>{item.images?item.images.map((src,index)=><img key={src} src={src} alt={index===0?"Triathlon swimming":index===1?"Triathlon cycling":"Triathlon running"} loading="lazy"/>):<img src={item.image} alt={item.alt} loading="lazy"/>}<span>{item.tag}</span></span>
   <span className="coach-visual-copy"><b>{item.title}</b><small>{item.sub}</small><i>Use this focus <Activity size={14}/></i></span>
  </button>)}</div>
 </section>;
}
