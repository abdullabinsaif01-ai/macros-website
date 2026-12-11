/**
 * MACROS muscle anatomy and training terminology reference.
 * Local reference data; English and Arabic labels are included.
 */
export interface MuscleEntry {
  id: string;
  name: string;
  arabic: string;
  region: string;
  function: string;
  arabicFunction: string;
  commonExercises: string[];
}
export interface TrainingTerm {
  term: string;
  arabic: string;
  meaning: string;
  example: string;
}

export const MUSCLE_ANATOMY: readonly MuscleEntry[] = [
  { id:'pectoralis-major', name:'Pectoralis major', arabic:'العضلة الصدرية الكبرى', region:'Chest', function:'Brings the arm across the body and assists shoulder flexion and internal rotation.', arabicFunction:'تقريب الذراع نحو منتصف الجسم والمساعدة في ثني الكتف ودورانه للداخل.', commonExercises:['Push-up','Dumbbell bench press','Incline dumbbell press'] },
  { id:'pectoralis-minor', name:'Pectoralis minor', arabic:'العضلة الصدرية الصغرى', region:'Chest / shoulder girdle', function:'Helps position and stabilise the scapula.', arabicFunction:'تساعد على تحريك وتثبيت لوح الكتف.', commonExercises:['Push-up plus','Scapular control drills'] },
  { id:'latissimus-dorsi', name:'Latissimus dorsi (lats)', arabic:'العضلة الظهرية العريضة', region:'Back', function:'Extends, adducts and internally rotates the upper arm.', arabicFunction:'تمديد الذراع وتقريبه وتدويره للداخل عند مفصل الكتف.', commonExercises:['Pull-up / lat pulldown','Single-arm dumbbell row','Assisted pull-up'] },
  { id:'trapezius', name:'Trapezius (upper, middle, lower)', arabic:'العضلة شبه المنحرفة', region:'Upper back / neck', function:'Controls scapular elevation, retraction, depression and upward rotation.', arabicFunction:'تتحكم في رفع لوح الكتف وسحبه وخفضه ودورانه للأعلى.', commonExercises:['Farmer carry','Face pull / band pull-apart','Prone Y-T-W raise'] },
  { id:'rhomboids', name:'Rhomboids', arabic:'العضلات المُعَيَّنية', region:'Upper back', function:'Retract and help stabilise the scapula.', arabicFunction:'تسحب لوح الكتف إلى الخلف وتساعد على تثبيته.', commonExercises:['Chest-supported dumbbell row','Seated cable row','Face pull / band pull-apart'] },
  { id:'erector-spinae', name:'Erector spinae', arabic:'العضلات الناصبة للفقار', region:'Back', function:'Extend the spine and resist unwanted spinal flexion.', arabicFunction:'تمدد العمود الفقري وتقاوم الانحناء غير المرغوب فيه.', commonExercises:['Romanian deadlift','Bird dog','Suitcase carry'] },
  { id:'deltoids', name:'Deltoids (front, side, rear)', arabic:'العضلة الدالية: الأمامية والجانبية والخلفية', region:'Shoulders', function:'Raise and move the arm; each head contributes differently to shoulder movement.', arabicFunction:'ترفع الذراع وتحركه؛ ولكل جزء دور مختلف في حركة الكتف.', commonExercises:['Lateral raise','Dumbbell bench press','Prone Y-T-W raise'] },
  { id:'rotator-cuff', name:'Rotator cuff (supraspinatus, infraspinatus, teres minor, subscapularis)', arabic:'الكُفَّة المُدَوِّرة للكتف', region:'Shoulders', function:'Centres and stabilises the humeral head during shoulder movement.', arabicFunction:'تساعد على تثبيت رأس عظم العضد داخل مفصل الكتف أثناء الحركة.', commonExercises:['Band external rotation','Shoulder controlled articular rotations','Wall slide'] },
  { id:'biceps-brachii', name:'Biceps brachii', arabic:'العضلة ذات الرأسين العضدية', region:'Arms', function:'Flexes the elbow and supinates the forearm.', arabicFunction:'تثني مفصل المرفق وتدير الساعد بحيث تتجه راحة اليد للأعلى.', commonExercises:['Pull-up / lat pulldown','Assisted pull-up','Seated cable row'] },
  { id:'triceps-brachii', name:'Triceps brachii', arabic:'العضلة ثلاثية الرؤوس العضدية', region:'Arms', function:'Extends the elbow.', arabicFunction:'تمد مفصل المرفق.', commonExercises:['Push-up','Dumbbell bench press','Incline dumbbell press'] },
  { id:'forearm-flexors-extensors', name:'Forearm flexors and extensors', arabic:'عضلات ثني وبسط الساعد والرسغ', region:'Forearms / grip', function:'Control wrist and finger flexion, extension and grip force.', arabicFunction:'تتحكم في ثني وبسط الرسغ والأصابع وقوة القبضة.', commonExercises:['Wrist curl and reverse curl','Farmer carry','Dead hang / towel hang'] },
  { id:'rectus-abdominis', name:'Rectus abdominis', arabic:'العضلة المستقيمة البطنية', region:'Core', function:'Flexes the trunk and helps resist excessive spinal extension.', arabicFunction:'تثني الجذع وتساعد على مقاومة التمدد الزائد للعمود الفقري.', commonExercises:['Dead bug','Cable crunch','Hollow-body hold progression'] },
  { id:'obliques', name:'Internal and external obliques', arabic:'العضلات المائلة الداخلية والخارجية للبطن', region:'Core', function:'Rotate and side-bend the trunk and resist unwanted rotation.', arabicFunction:'تدير الجذع وتميله جانبياً وتقاوم الدوران غير المرغوب فيه.', commonExercises:['Pallof press','Cable wood chop','Suitcase carry'] },
  { id:'transverse-abdominis', name:'Transverse abdominis', arabic:'العضلة المستعرضة البطنية', region:'Deep core', function:'Contributes to abdominal wall tension and trunk control.', arabicFunction:'تساهم في شد جدار البطن والتحكم في ثبات الجذع.', commonExercises:['Dead bug','Pallof press','Bird dog'] },
  { id:'multifidus', name:'Multifidus', arabic:'العضلات متعددة الشُّعَب', region:'Deep back / core', function:'Provides segmental control and stability between spinal vertebrae.', arabicFunction:'تساعد على التحكم والثبات بين فقرات العمود الفقري.', commonExercises:['Bird dog','Dead bug','Controlled trunk stability drills'] },
  { id:'diaphragm', name:'Diaphragm', arabic:'الحجاب الحاجز', region:'Breathing / trunk', function:'Primary muscle of breathing; coordinates with the trunk during bracing.', arabicFunction:'العضلة الرئيسية للتنفس وتنسق عملها مع عضلات الجذع أثناء التثبيت.', commonExercises:['Diaphragmatic breathing','Controlled bracing practice'] },
  { id:'gluteus-maximus', name:'Gluteus maximus', arabic:'العضلة الألوية الكبرى', region:'Hips / glutes', function:'Extends and externally rotates the hip.', arabicFunction:'تمد مفصل الورك وتساعد على تدويره للخارج.', commonExercises:['Hip thrust / glute bridge','Romanian deadlift','Step-up'] },
  { id:'gluteus-medius-minimus', name:'Gluteus medius and minimus', arabic:'العضلتان الألوية الوسطى والصغرى', region:'Hips / glutes', function:'Abduct the hip and help control pelvic position during single-leg stance.', arabicFunction:'تبعّدان الفخذ وتساعدان على تثبيت الحوض أثناء الوقوف على ساق واحدة.', commonExercises:['Hip abduction','Band-resisted lateral walk','Single-leg Romanian deadlift'] },
  { id:'hip-flexors', name:'Hip flexors (including iliopsoas)', arabic:'مثنيات الورك، ومنها العضلة الحرقفية القطنية', region:'Hips', function:'Flex the hip and help control thigh movement.', arabicFunction:'تثني مفصل الورك وتساعد على التحكم في حركة الفخذ.', commonExercises:['Step-up','Running drills','Hip flexor mobility lunge'] },
  { id:'adductors', name:'Hip adductors', arabic:'العضلات المُقَرِّبة للفخذ', region:'Inner thigh / hips', function:'Bring the thigh toward the midline and assist hip stability.', arabicFunction:'تقرب الفخذ نحو منتصف الجسم وتساعد على ثبات الورك.', commonExercises:['Copenhagen adductor progression','Lateral lunge','Front-foot elevated split squat'] },
  { id:'quadriceps', name:'Quadriceps (four muscles)', arabic:'العضلة رباعية الرؤوس الفخذية', region:'Front thigh', function:'Extend the knee; rectus femoris also assists hip flexion.', arabicFunction:'تمد مفصل الركبة؛ ويساعد المستقيم الفخذي أيضاً في ثني الورك.', commonExercises:['Goblet squat','Step-up','Leg press','Reverse lunge'] },
  { id:'hamstrings', name:'Hamstrings', arabic:'عضلات المأبض / أوتار الركبة', region:'Back thigh', function:'Flex the knee and extend the hip (except the short head of biceps femoris at the hip).', arabicFunction:'تثني الركبة وتمدد الورك، مع اختلاف وظيفة الرأس القصير للعضلة ذات الرأسين الفخذية.', commonExercises:['Romanian deadlift','Hamstring curl','Nordic hamstring curl progression'] },
  { id:'gastrocnemius-soleus', name:'Gastrocnemius and soleus (calves)', arabic:'العضلتان التوأمية والنعلية', region:'Lower leg', function:'Plantarflex the ankle; gastrocnemius also assists knee flexion.', arabicFunction:'تثنيان القدم للأسفل عند الكاحل؛ وتساعد التوأمية أيضاً في ثني الركبة.', commonExercises:['Calf raise','Single-leg calf raise','Jump rope'] },
  { id:'tibialis-anterior', name:'Tibialis anterior', arabic:'العضلة الظنبوبية الأمامية', region:'Front lower leg', function:'Dorsiflexes and helps invert the foot.', arabicFunction:'ترفع مقدمة القدم للأعلى وتساعد على قلب باطن القدم للداخل.', commonExercises:['Tibialis raise','Ankle knee-to-wall rocks'] },
  { id:'neck-muscles', name:'Cervical muscles (deep neck flexors and extensors)', arabic:'عضلات الرقبة العميقة ومُدَدِّدات الرقبة', region:'Neck', function:'Control head position and cervical movement.', arabicFunction:'تتحكم في وضع الرأس وحركة الفقرات العنقية.', commonExercises:['Neck isometric holds','Gentle neck control drills'] }
];

export const TRAINING_TERMS: readonly TrainingTerm[] = [
 {term:'Concentric contraction',arabic:'انقباض عضلي تقصيري',meaning:'The muscle produces force while shortening.',example:'The lifting phase of a dumbbell curl.'},
 {term:'Eccentric contraction',arabic:'انقباض عضلي تطويلي',meaning:'The muscle produces force while lengthening under control.',example:'The lowering phase of a squat or curl.'},
 {term:'Isometric contraction',arabic:'انقباض عضلي ثابت الطول',meaning:'The muscle produces force without a noticeable change in joint angle.',example:'Holding a plank.'},
 {term:'Agonist',arabic:'العضلة المحرّكة الرئيسية',meaning:'The muscle primarily responsible for producing a movement.',example:'Quadriceps during knee extension.'},
 {term:'Antagonist',arabic:'العضلة المضادّة للحركة',meaning:'A muscle that opposes or controls the action of the agonist.',example:'Hamstrings oppose knee extension.'},
 {term:'Synergist',arabic:'العضلة المساعدة',meaning:'A muscle that assists the prime mover.',example:'Triceps assist the chest during a push-up.'},
 {term:'Stabiliser',arabic:'العضلة المُثبِّتة',meaning:'A muscle that helps hold a joint or body segment steady.',example:'Rotator cuff during a press.'},
 {term:'Origin',arabic:'منشأ العضلة',meaning:'The attachment usually described as the more stable or proximal attachment.',example:'Anatomical attachment point; it can move depending on the task.'},
 {term:'Insertion',arabic:'مرتكز العضلة',meaning:'The attachment usually described as the more mobile or distal attachment.',example:'The muscle pulls its attachments toward one another.'},
 {term:'Range of motion (ROM)',arabic:'مدى الحركة',meaning:'The available or intentionally used movement range at a joint.',example:'Use a squat depth you can control comfortably.'},
 {term:'Plane of motion',arabic:'مستوى الحركة',meaning:'A way to describe movement direction: sagittal, frontal or transverse.',example:'Squats are mainly sagittal; lateral lunges are mainly frontal.'},
 {term:'Sagittal plane',arabic:'المستوى السهمي',meaning:'Divides the body into left and right; common movements include flexion and extension.',example:'Squat, hinge, biceps curl.'},
 {term:'Frontal plane',arabic:'المستوى الجبهي',meaning:'Divides the body into front and back; common movements include abduction and adduction.',example:'Lateral lunge and lateral raise.'},
 {term:'Transverse plane',arabic:'المستوى المستعرض / الأفقي',meaning:'Divides the body into upper and lower; common movements include rotation.',example:'Cable wood chop and rotational throw.'},
 {term:'Flexion',arabic:'الثني',meaning:'Usually decreases the angle between body segments.',example:'Bending the elbow.'},
 {term:'Extension',arabic:'المدّ / البسط',meaning:'Usually increases the angle between body segments.',example:'Straightening the knee.'},
 {term:'Abduction',arabic:'الإبعاد',meaning:'Movement away from the body's midline.',example:'Raising the arm sideways.'},
 {term:'Adduction',arabic:'التقريب',meaning:'Movement toward the body's midline.',example:'Bringing the arm back toward the torso.'},
 {term:'Internal rotation',arabic:'الدوران الداخلي',meaning:'Rotation of a limb toward the body's midline.',example:'Internal rotation at the shoulder.'},
 {term:'External rotation',arabic:'الدوران الخارجي',meaning:'Rotation of a limb away from the body's midline.',example:'External rotation at the shoulder.'},
 {term:'Unilateral training',arabic:'التدريب أحادي الجانب',meaning:'An exercise performed mainly with one limb at a time.',example:'Single-leg Romanian deadlift.'},
 {term:'Bilateral training',arabic:'التدريب ثنائي الجانب',meaning:'An exercise performed with both limbs working together.',example:'Goblet squat.'},
 {term:'Hypertrophy',arabic:'التضخّم العضلي',meaning:'An increase in muscle size, generally from repeated training stimulus and recovery.',example:'Progressive resistance training over time.'},
 {term:'Progressive overload',arabic:'التحميل التدريجي',meaning:'Gradually increasing a suitable training demand as the body adapts.',example:'Add a rep, a small amount of load or a set when ready.'},
 {term:'Reps in reserve (RIR)',arabic:'التكرارات المتبقية قبل الفشل',meaning:'How many additional good-quality repetitions you estimate you could complete.',example:'2 RIR means stopping with about two clean reps left.'},
 {term:'Rate of perceived exertion (RPE)',arabic:'مقياس الجهد المُدرَك',meaning:'A subjective rating of how hard a set or session feels.',example:'RPE 8 is hard but not an all-out maximum.'},
 {term:'Tempo',arabic:'إيقاع أداء التكرار',meaning:'The timing or speed of each part of a repetition.',example:'3-1-1 can mean 3 seconds lowering, 1 second pause, 1 second lifting.'},
 {term:'Training volume',arabic:'حجم التدريب',meaning:'The amount of work completed, often tracked as sets and repetitions or total load.',example:'Three sets of ten reps.'},
 {term:'Training intensity',arabic:'شدة التدريب',meaning:'How demanding the work is, often expressed as load relative to ability or effort.',example:'A heavier set with fewer reps.'},
 {term:'DOMS',arabic:'ألم العضلات المتأخر',meaning:'Muscle soreness that can appear after unfamiliar or demanding exercise; it is not a required sign of progress.',example:'Soreness 12–48 hours after a new session.'},
 {term:'Warm-up',arabic:'الإحماء',meaning:'Progressive activity that prepares the body for the session.',example:'Easy movement followed by exercise-specific preparation.'},
 {term:'Deload',arabic:'أسبوع تخفيف الحمل',meaning:'A planned temporary reduction in training stress to support recovery.',example:'Reduce hard sets and total volume for a week.'}
];

export function searchMuscleAnatomy(query: string): MuscleEntry[] {
 const q=query.trim().toLowerCase();
 if(!q) return [...MUSCLE_ANATOMY];
 return MUSCLE_ANATOMY.filter(m => [m.name,m.arabic,m.region,m.function,...m.commonExercises].join(' ').toLowerCase().includes(q));
}
export function searchTrainingTerms(query: string): TrainingTerm[] {
 const q=query.trim().toLowerCase();
 if(!q) return [...TRAINING_TERMS];
 return TRAINING_TERMS.filter(t => [t.term,t.arabic,t.meaning,t.example].join(' ').toLowerCase().includes(q));
}
