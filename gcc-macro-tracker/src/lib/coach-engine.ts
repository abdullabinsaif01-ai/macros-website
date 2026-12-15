import { macrosMenu } from '../data/macros-menu';
import { buildFourWeekProgression, buildWeeklyBlueprint, selectExerciseRotation, type CoachSport } from './coach-programming';
import { classifyExercise, detectLimitationRegions, isExerciseSuitableForLimitations, movementPattern, prescribeExercise, selectDiverseExercises, type ExerciseRole, type MovementPattern, type ProgrammingLevel } from './coach-exercise-rules';
import { MUSCLE_ANATOMY, TRAINING_TERMS, searchMuscleAnatomy, searchTrainingTerms } from './coach-anatomy';
export type CoachMode = 'plan' | 'checkin' | 'swap' | 'explain';
export type CoachInput = {
  category: 'sport' | 'physique' | 'women' | 'general';
  focus: string; level: 'beginner' | 'advanced';
  days: number; minutes: number; equipment: string; injuries: string;
  age: string; weight: string; height: string; sex: string;
  mealGoal: string; cardio: string; womenContext: string; extra: string;
};
type Exercise = {
  id: string; name: string; muscles: string; equipment: string[]; groups: string[];
  pattern: MovementPattern; role: ExerciseRole; level: 'beginner' | 'advanced'; substitutionFor?: string;
  why: string; cues: string[]; avoid: string; easier: string; harder: string; home: string;
};
const ex = (name:string,muscles:string,equipment:string[],groups:string,why:string,cues:string[],avoid:string,easier:string,harder:string,home:string):Exercise =>
  ({id:name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),name,muscles,equipment,groups:groups.split(' '),pattern:movementPattern(name),role:classifyExercise(name),level:/nordic|trap-bar|weighted|advanced|rotational throw|skater jump|single-leg|bulgarian|turkish get-up|kettlebell swing/i.test(name)?'advanced':'beginner',why,cues,avoid,easier,harder,home});
const LIBRARY: Exercise[] = [
 ex('Goblet squat','Quads, glutes, core',['dumbbell','kettlebell'],'striking grappling racket team physique women general','Builds leg drive, stance strength and controlled lower-body force.',['Keep the whole foot grounded','Brace before descending','Track knees over toes','Use a depth you can control'],'Knees collapsing inward or heels lifting.','Box squat','Front squat','Bodyweight squat'),
 ex('Romanian deadlift','Hamstrings, glutes, back',['dumbbell','barbell'],'striking grappling motorsport racket team endurance physique women','Develops the posterior chain for sprinting, hip extension and robust movement.',['Soften knees','Push hips back','Keep weights close','Finish tall without leaning back'],'Rounding the back or turning it into a squat.','Dowel hip hinge','Barbell RDL','Backpack hip hinge'),
 ex('Bulgarian split squat','Quads, glutes',['dumbbell','bench'],'striking racket team physique women','Builds single-leg strength, balance and control for cutting, kicking and lunging.',['Use a stable stance','Lower under control','Keep front foot planted','Drive through the whole foot'],'Front knee collapsing or bouncing at the bottom.','Supported split squat','Loaded Bulgarian split squat','Bodyweight split squat'),
 ex('Pull-up / lat pulldown','Lats, biceps, upper back',['pull-up bar','cable'],'striking grappling motorsport racket team physique women climbing','Builds pulling strength for clinch, grip, posture and upper-body balance.',['Start with shoulders controlled','Pull elbows toward ribs','Avoid swinging','Lower slowly'],'Shrugging or using momentum.','Band-assisted pull-up','Weighted pull-up','Backpack row or band row'),
 ex('Push-up','Chest, triceps, shoulders, core',['floor'],'striking motorsport racket team physique women general','Builds pressing strength and trunk control with minimal equipment.',['Hands just outside shoulders','Keep ribs and hips aligned','Lower as one unit','Push the floor away'],'Sagging hips or flared elbows.','Incline push-up','Weighted or explosive push-up','Wall push-up'),
 ex('Pallof press','Obliques, deep core',['cable','resistance band'],'striking motorsport racket team general','Trains anti-rotation control to transfer force and resist unwanted trunk movement.',['Stand side-on to anchor','Brace gently','Press without rotating','Breathe throughout'],'Letting the band turn the torso.','Short-range band hold','Half-kneeling Pallof press','Standing self-resisted anti-rotation hold'),
 ex('Medicine-ball rotational throw','Hips, obliques, shoulders',['medicine ball','wall'],'striking racket team','Develops hip-to-trunk power for punches, swings and changes of direction.',['Load through hips','Rotate from the floor upward','Brace the landing','Use a light ball first'],'Throwing only with the arms or twisting through pain.','Standing band rotation','Step-behind rotational throw','Fast controlled shadow rotation'),
 ex('Face pull / band pull-apart','Rear delts, rotator cuff, upper back',['cable','resistance band'],'striking grappling motorsport racket team physique women','Supports shoulder control and balances repeated pressing, gripping and overhead work.',['Pull toward eye level','Keep ribs down','Lead with elbows','Control the return'],'Arching the lower back or shrugging hard.','Band pull-apart','Cable face pull','Prone T raise'),
 ex('Farmer carry','Forearms, grip, traps, trunk',['dumbbells','kettlebells'],'striking grappling motorsport climbing','Builds grip and whole-body bracing under load.',['Stand tall','Keep shoulders level','Walk with short controlled steps','Breathe behind the brace'],'Leaning or letting the weights swing.','Light suitcase carry','Heavy farmer carry','Loaded backpack carry'),
 ex('Neck isometric holds','Neck muscles',['hands','light band'],'striking grappling motorsport','Builds gentle neck endurance for sport posture; loading must remain light and controlled.',['Use very light pressure','Hold neutral alignment','Work front, back and sides','Stop immediately for symptoms'],'Bridging, jerking or forcing end range.','Gentle hand-resisted holds','Light band holds','Gentle hand-resisted holds'),
 ex('Jump rope','Calves, coordination, aerobic system',['rope'],'striking racket team endurance','Develops rhythm, footwork and low-level conditioning.',['Stay tall','Use small relaxed jumps','Turn rope from wrists','Start with short bouts'],'Jumping through pain or landing heavily.','Marching rope pattern','Fast intervals','Low-impact marching'),
 ex('Single-leg Romanian deadlift','Hamstrings, glutes, balance',['dumbbell'],'striking grappling racket team endurance','Builds hip stability and single-leg control for kicks, running and cutting.',['Keep hips square','Reach back with free leg','Maintain a soft knee','Move slowly'],'Opening the hip or losing balance under load.','Supported bodyweight hinge','Loaded single-leg RDL','Supported bodyweight hinge'),
 ex('Single-arm dumbbell row','Lats, rhomboids, biceps',['dumbbell','bench'],'grappling motorsport racket team physique women climbing','Builds pulling strength for grips, posture and shoulder balance.',['Brace on support','Pull elbow toward hip','Keep torso quiet','Lower with control'],'Rotating the torso to lift the weight.','Band row','Chest-supported heavy row','Backpack row'),
 ex('Kettlebell swing','Glutes, hamstrings, trunk',['kettlebell'],'grappling team','Trains explosive hip extension for takedowns, acceleration and repeated efforts.',['Hinge rather than squat','Snap hips forward','Keep arms relaxed','Stop at chest height'],'Lifting with shoulders or hyperextending the back.','Dowel hinge drill','Heavier swing','Fast bodyweight hip hinge'),
 ex('Hip thrust / glute bridge','Glutes, hamstrings',['bench','barbell'],'grappling physique women general','Builds hip extension for bridging, sprinting and glute strength.',['Tuck ribs down','Drive through feet','Pause at the top','Keep chin gently tucked'],'Overarching the lower back.','Floor glute bridge','Loaded hip thrust','Floor glute bridge'),
 ex('Turkish get-up','Shoulders, trunk, hips',['kettlebell'],'grappling general','Develops whole-body coordination and shoulder stability through controlled transitions.',['Learn unloaded first','Keep eyes on the weight','Move one step at a time','Keep wrist stacked'],'Rushing transitions or loading before control.','Segmented unloaded get-up','Loaded get-up','Unloaded segmented get-up'),
 ex('Dead hang / towel hang','Grip, forearms, shoulders',['pull-up bar','towel'],'grappling climbing','Builds grip endurance relevant to holds and pulling.',['Use a secure bar','Keep shoulders comfortable','Start with short holds','Step down safely'],'Continuing through finger or shoulder pain.','Feet-assisted hang','Towel hang','Towel squeeze holds'),
 ex('Copenhagen plank','Adductors, obliques',['bench'],'grappling team racket','Builds groin and adductor capacity for lateral movement and grappling.',['Start with short lever','Keep hips lifted','Stay in a straight line','Use pain-free range'],'Dropping the hips or forcing a painful hold.','Bent-knee short lever','Long-lever Copenhagen','Side plank'),
 ex('Neck and shoulder mobility','Neck, upper back, shoulders',['none'],'motorsport grappling striking general','Maintains comfortable movement for posture and sport positions.',['Move slowly','Stay in a pain-free range','Avoid circles under load','Breathe normally'],'Forcing range or stretching into symptoms.','Small-range mobility','Controlled CARs','Small-range mobility'),
 ex('Plank / side plank','Abdominals, obliques, trunk',['floor'],'motorsport racket team general physique women','Builds trunk endurance for stable posture and force transfer.',['Keep ribs stacked over pelvis','Squeeze glutes lightly','Breathe normally','Stop before form breaks'],'Holding breath or sagging hips.','Knee plank','Long-lever or weighted plank','Wall plank'),
 ex('Bird dog','Spinal stabilisers, glutes',['floor'],'motorsport general','Trains controlled trunk stability and coordination for seated posture and back tolerance.',['Reach long not high','Keep hips level','Move slowly','Exhale as you extend'],'Rotating the pelvis or arching the back.','Arm-only or leg-only reach','Band-resisted bird dog','Quadruped arm reach'),
 ex('Wrist curl and reverse curl','Forearms',['dumbbell'],'motorsport racket grappling climbing','Builds forearm capacity for steering, racket control and gripping.',['Use light load first','Support forearm','Move through comfortable range','Lower slowly'],'Training through elbow or wrist pain.','Isometric wrist hold','Higher-rep controlled sets','Light water-bottle wrist work'),
 ex('Lateral lunge','Glutes, adductors, quads',['none','dumbbell'],'racket team','Builds side-to-side strength and control for court coverage and direction changes.',['Step wide','Sit into the hip','Keep opposite leg long','Push floor away to return'],'Knee collapsing or forcing depth.','Short lateral step','Loaded lateral lunge','Bodyweight shallow lateral step'),
 ex('Skater jump / lateral bound','Glutes, calves, adductors',['none'],'racket team','Develops lateral power and landing control for court movement.',['Start with small distances','Land quietly','Hold balance briefly','Keep knee aligned'],'Large jumps before landing control.','Lateral step and stick','Repeated bounds','Lateral step and stick'),
 ex('Band external rotation','Rotator cuff',['resistance band'],'racket team striking swimming physique women','Supports shoulder control for repeated racket swings, punches and overhead movement.',['Keep elbow near side','Use light tension','Rotate without trunk movement','Return slowly'],'Using heavy resistance or twisting the torso.','Isometric external-rotation hold','Higher-rep band rotation','Self-resisted external rotation'),
 ex('Step-up','Quads, glutes, calves',['bench','step'],'racket team endurance physique women general','Builds single-leg strength and controlled force for running and court movement.',['Use a stable step','Place whole foot on step','Drive through lead leg','Lower slowly'],'Pushing excessively off the trailing foot.','Low step-up','Loaded high step-up','Stair step-up'),
 ex('Calf raise','Calves, Achilles complex',['step'],'racket team endurance general','Builds lower-leg capacity for running, jumping and repeated footwork.',['Use full comfortable range','Pause at the top','Lower slowly','Keep pressure through big toe base'],'Bouncing or progressing load too quickly.','Seated calf raise','Single-leg loaded raise','Double-leg floor raise'),
 ex('Nordic hamstring curl progression','Hamstrings',['partner','anchor'],'team endurance','Builds hamstring strength for sprinting and deceleration; progress gradually.',['Use assistance','Keep hips extended','Lower slowly','Use small range initially'],'Dropping suddenly or forcing full range.','Band-assisted eccentric','Full Nordic curl','Bridge walkout'),
 ex('Copenhagen adductor progression','Adductors, trunk',['bench'],'team racket','Builds adductor capacity for cutting, kicking and lateral movement.',['Begin short lever','Keep body aligned','Hold a manageable time','Progress gradually'],'Starting with a long lever before ready.','Bent-knee hold','Long-lever hold','Side-lying adduction'),
 ex('Trap-bar deadlift','Glutes, hamstrings, quads, back',['trap bar'],'team endurance physique','Develops whole-body force with a manageable lifting position for many athletes.',['Brace before lift','Push floor away','Keep load close','Stand tall without leaning back'],'Rounding under load or jerking from floor.','Kettlebell deadlift','Heavy trap-bar deadlift','Backpack deadlift'),
 ex('Zone 2 cycling or brisk walk','Aerobic system',['bike','outdoors'],'motorsport endurance team general','Builds aerobic base at a pace where full sentences remain possible.',['Keep effort conversational','Start with manageable duration','Stay hydrated','Build time gradually'],'Turning every session into a hard effort.','10-15 min easy walk','Longer steady session','Indoor marching'),
 ex('Running intervals','Aerobic and anaerobic systems',['track','outdoors'],'striking racket team endurance','Develops repeat-effort capacity when the athlete already has an aerobic base.',['Warm up first','Keep fast reps controlled','Recover fully enough to repeat','Stop if form breaks'],'Starting hard intervals as a beginner or through pain.','Run-walk intervals','Longer or faster intervals','Brisk walk intervals'),
 ex('Swimming technique intervals','Aerobic system, shoulders, trunk',['pool'],'endurance','Builds sport-specific aerobic fitness and efficient movement.',['Keep effort controlled','Prioritise technique','Rest before form deteriorates','Build distance gradually'],'Forcing volume with shoulder pain.','Easy short lengths','Longer structured intervals','Water walking if available'),
 ex('Hip 90/90 mobility','Hip rotators',['floor'],'striking grappling general','Supports hip range for kicking, guard positions and comfortable squatting.',['Sit tall','Move slowly','Use hands for support','Stay within comfortable range'],'Forcing knees toward floor.','Supported seated rotation','Active 90/90 lift-offs','Supported seated rotation'),
 ex('Thoracic rotations','Thoracic spine, trunk',['floor'],'striking racket motorsport general','Supports comfortable trunk rotation for striking, racket power and posture.',['Keep hips still','Rotate through upper back','Follow hand with eyes','Breathe out gently'],'Forcing the lower back to twist.','Open-book small range','Quadruped rotation','Seated gentle rotation'),
 ex('Goblet box squat','Quads, glutes',['dumbbell','box'],'physique women general','Provides a controlled squat pattern while managing depth.',['Sit back to target','Keep feet grounded','Brace gently','Stand smoothly'],'Dropping onto the box.','Bodyweight box squat','Loaded box squat','Bodyweight sit-to-stand'),
 ex('Lat pulldown','Lats, biceps',['cable'],'physique women climbing','Builds upper-back strength and supports balanced upper-body development.',['Use comfortable grip','Pull elbows down','Keep torso steady','Control the top'],'Pulling behind the neck or swinging.','Band pulldown','Weighted pull-up','Band row'),
 ex('Dumbbell bench press','Chest, triceps, shoulders',['dumbbells','bench'],'physique women','Builds pressing strength through a controllable range.',['Set shoulder blades comfortably','Lower with control','Keep wrists stacked','Press without bouncing'],'Excessive elbow flare or painful depth.','Incline push-up','Heavier dumbbell press','Wall push-up'),
 ex('Lateral raise','Side delts',['dumbbells','cable'],'physique women','Develops shoulder strength and upper-body shape as part of balanced training.',['Use light load','Raise in scapular plane','Keep neck relaxed','Lower slowly'],'Swinging or shrugging the load.','Bent-elbow raise','Cable lateral raise','Light bottle lateral raise'),
 ex('Hip abduction','Glute medius, hip stabilisers',['band','machine'],'physique women','Adds direct hip-abductor work for lower-body development and pelvic control.',['Keep pelvis still','Move slowly','Use controlled range','Avoid momentum'],'Rolling the pelvis or using momentum.','Side-lying abduction','Cable or machine abduction','Side-lying abduction'),
 ex('Cable or band kickback','Glutes',['cable','band'],'physique women','Adds targeted hip-extension volume after compound lower-body work.',['Brace trunk','Move from hip','Pause briefly','Avoid arching back'],'Swinging the leg or arching the spine.','Quadruped hip extension','Cable kickback','Quadruped hip extension'),
 ex('Leg press','Quads, glutes',['machine'],'physique women','Allows progressive lower-body loading with external support.',['Keep hips supported','Use comfortable depth','Track knees with toes','Control the return'],'Allowing pelvis to curl or knees to collapse.','Sit-to-stand','Single-leg leg press','Bodyweight squat'),
 ex('Dead bug','Deep core, hip flexors',['floor'],'physique women general motorsport','Builds trunk control while limbs move independently.',['Keep ribs down','Move opposite arm and leg','Use slow range','Breathe steadily'],'Arching lower back or rushing.','Heel taps','Long-lever dead bug','Supine heel taps'),
 ex('Glute bridge','Glutes, hamstrings',['floor'],'physique women general','Builds hip extension with minimal equipment.',['Feet hip-width','Ribs down','Squeeze glutes at top','Lower slowly'],'Pushing through lower back.','Short-range bridge','Single-leg bridge','Floor bridge'),
 ex('Goblet or sumo squat','Quads, glutes, adductors',['dumbbell','kettlebell'],'physique women','Builds lower-body strength with a different stance emphasis.',['Brace gently','Keep knees tracking','Use comfortable depth','Stand through whole foot'],'Forcing stance width or depth.','Bodyweight squat','Loaded sumo squat','Bodyweight squat'),
 ex('Cable crunch','Abdominals',['cable'],'physique','Trains trunk flexion in a controlled, loaded range.',['Move ribs toward pelvis','Keep hips steady','Exhale on effort','Return slowly'],'Pulling with arms or yanking neck.','Reverse crunch','Loaded cable crunch','Dead bug'),
 ex('Walking lunge','Quads, glutes',['dumbbells'],'physique women team','Builds unilateral strength and coordination.',['Take stable stride','Lower under control','Keep torso stacked','Push through front foot'],'Knee collapsing or stride too narrow.','Reverse lunge supported','Loaded walking lunge','Reverse lunge'),
 ex('Bird dog and glute bridge circuit','Trunk, glutes',['floor'],'general','Supports controlled trunk and hip strength for everyday movement.',['Move slowly','Keep spine neutral','Breathe normally','Use pain-free range'],'Rushing or forcing range.','Short-range versions','Longer holds','Quadruped reach and floor bridge'),
 ex('Cat-cow and ankle rocks','Spine, ankles',['floor'],'general','Gentle movement to prepare joints and reduce stiffness before training.',['Move with breath','Stay comfortable','Avoid forcing end range','Repeat smoothly'],'Bouncing or stretching into pain.','Small range','Longer controlled sequence','Small range'),
 ex('Chin tuck and wall angel','Deep neck flexors, upper back',['wall'],'general','Builds postural awareness and upper-back movement for desk-based routines.',['Keep chin level','Slide arms only as far as comfortable','Keep ribs down','Breathe steadily'],'Forcing neck position or arching back.','Chin tuck only','Wall angel with pause','Seated chin tuck'),
 ex('Sit-to-stand','Quads, glutes',['chair'],'general','Builds practical leg strength and confidence with a stable support.',['Feet under knees','Lean forward slightly','Stand smoothly','Lower with control'],'Dropping onto chair or pushing through pain.','Higher chair with hands','Loaded sit-to-stand','Supported partial stand'),
 ex('Supported single-leg balance','Foot, ankle, hip stabilisers',['wall','chair'],'general','Builds balance and control with a safe hand support nearby.',['Stand near support','Keep gaze steady','Use light fingertip support','Switch sides'],'Closing eyes or removing support before ready.','Two-foot weight shifts','Reach variations','Supported weight shifts'),
 ex('Reverse lunge','Quads, glutes, adductors',['none','dumbbells'],'striking grappling racket team physique women general','Builds unilateral leg strength with a controllable step-back pattern.',['Step back far enough to stay balanced','Lower vertically under control','Keep front foot planted','Push through the whole front foot'],'Front knee collapsing or losing balance.','Supported shallow reverse lunge','Loaded reverse lunge','Bodyweight supported reverse lunge'),
 ex('Front-foot elevated split squat','Quads, glutes',['small step','dumbbell'],'striking grappling racket team physique women','Builds single-leg strength through a longer comfortable range when mobility allows.',['Use a low stable elevation','Keep pelvis level','Lower slowly','Drive through front foot'],'Forcing depth or allowing the front heel to lift.','Regular supported split squat','Loaded front-foot elevated split squat','Bodyweight split squat'),
 ex('Chest-supported dumbbell row','Lats, rhomboids, rear delts',['incline bench','dumbbells'],'grappling motorsport racket team physique women climbing','Builds upper-back pulling strength while reducing the need to brace the lower back.',['Set bench to a low incline','Keep chest supported','Pull elbows toward hips','Lower without shrugging'],'Lifting chest off bench or jerking weights.','Light band row','Heavier chest-supported row','Prone W raise'),
 ex('Seated cable row','Lats, mid-back, biceps',['cable'],'grappling motorsport racket team physique women climbing','Builds repeatable horizontal pulling strength for posture and grip-related sports.',['Sit tall','Start with shoulders controlled','Pull toward lower ribs','Return slowly'],'Rocking torso to move the load.','Resistance-band row','Heavier cable row','Seated band row'),
 ex('Incline dumbbell press','Upper chest, shoulders, triceps',['incline bench','dumbbells'],'striking racket team physique women','Develops upper-body pressing strength through a controlled range.',['Use a modest bench angle','Keep wrists stacked','Lower under control','Stop at a comfortable depth'],'Excessive arching or painful shoulder range.','Incline push-up','Heavier incline dumbbell press','Incline wall push-up'),
 ex('Landmine press','Shoulders, upper chest, trunk',['landmine','barbell'],'striking grappling racket team motorsport physique','Builds angled pressing strength with a stable trunk and shoulder-friendly path for many users.',['Brace gently','Press forward and upward','Keep ribs stacked','Control the return'],'Leaning back or forcing shoulder range.','Half-kneeling light press','Standing heavier landmine press','Band diagonal press'),
 ex('Assisted pull-up','Lats, biceps, upper back',['assisted pull-up machine','resistance band'],'grappling motorsport racket team climbing physique women','Builds vertical pulling strength with assistance matched to current ability.',['Start from a controlled hang','Pull elbows toward ribs','Avoid swinging','Lower smoothly'],'Kipping or painful shoulder range.','Band pulldown','Reduce assistance gradually','Resistance-band pulldown'),
 ex('Hamstring curl','Hamstrings',['machine','resistance band'],'team endurance physique women general','Adds direct knee-flexion hamstring work to complement hip-hinge exercises.',['Align knee with machine pivot','Curl smoothly','Pause briefly','Return slowly'],'Using momentum or cramping through the set.','Standing band curl','Single-leg curl','Prone band curl'),
 ex('Tibialis raise','Front of lower leg',['wall'],'racket team endurance motorsport general','Develops anterior lower-leg capacity to complement calf work and foot control.',['Lean against wall','Lift toes toward shins','Keep heels grounded','Lower slowly'],'Rocking body or rushing repetitions.','Seated toe raises','Loaded tibialis raise','Seated toe raises'),
 ex('Single-leg calf raise','Calves, Achilles complex',['step','wall'],'racket team endurance general','Builds unilateral calf strength and controlled ankle capacity.',['Use support for balance','Rise through big toe base','Pause at top','Lower slowly'],'Bouncing or forcing painful range.','Double-leg calf raise','Loaded single-leg calf raise','Supported floor calf raise'),
 ex('Pogo hops','Calves, ankles, elastic stiffness',['none'],'striking racket team endurance','Develops low-amplitude elastic ankle stiffness for athletes already tolerating impact.',['Start with tiny hops','Keep contacts quiet','Stay tall','Stop when contacts become heavy'],'Using high volume before impact tolerance is established.','Calf raise and quick march','Short repeated pogo sets','Fast low-impact calf raises'),
 ex('Box jump and stick','Glutes, quads, calves, landing control',['box'],'team racket striking','Develops explosive intent and landing skill with a low box and full reset between repetitions.',['Choose a low box','Jump with full intent','Land softly and hold','Step down carefully'],'Jumping down or increasing height before landing skill.','Squat to calf raise','Slightly higher box jump','Fast sit-to-stand'),
 ex('Deceleration snap-down','Quads, glutes, calves, trunk',['none'],'team racket striking','Practises absorbing force and aligning joints before higher-speed changes of direction.',['Rise onto toes','Drop into athletic stance','Land quietly','Hold stable position'],'Knees collapsing or adding speed before control.','Slow quarter squat to hold','Faster snap-down','Supported athletic stance drill'),
 ex('Band-resisted lateral walk','Glute medius, hip stabilisers',['resistance band'],'racket team physique women general','Trains hip-abductor endurance for pelvic control and lateral movement.',['Use light band tension','Keep toes forward','Take small steps','Keep pelvis level'],'Rocking torso or dragging feet.','Side-lying hip abduction','Stronger band or longer steps','Side-lying hip abduction'),
 ex('Suitcase carry','Obliques, grip, trunk, hips',['dumbbell','kettlebell'],'motorsport grappling racket team general','Trains anti-lateral-flexion trunk control while walking under a one-sided load.',['Hold weight at one side','Stay tall','Keep shoulders level','Walk slowly and breathe'],'Leaning toward or away from the load.','Light one-hand carry','Heavier suitcase carry','Loaded shopping-bag carry'),
 ex('Cable wood chop','Obliques, hips, shoulders',['cable'],'striking racket team general','Builds controlled diagonal force transfer through hips and trunk.',['Set cable around chest height','Rotate through upper back and hips','Keep knees soft','Control both directions'],'Pulling only with arms or twisting through pain.','Light band diagonal press','Half-kneeling heavier chop','Standing self-resisted diagonal press'),
 ex('Half-kneeling cable lift','Obliques, shoulders, hips',['cable'],'striking racket team motorsport','Trains diagonal trunk control with a stable half-kneeling base.',['Squeeze rear glute gently','Keep pelvis facing forward','Lift diagonally with control','Breathe throughout'],'Arching lower back or rotating uncontrollably.','Light band lift','Tall-kneeling cable lift','Half-kneeling band lift'),
 ex('Medicine-ball chest pass','Chest, triceps, trunk',['medicine ball','wall'],'striking racket team','Develops upper-body explosive intent with a light ball and controlled catch or rebound.',['Use a light ball','Brace before passing','Push explosively','Reset each repetition'],'Using a heavy ball or continuing when speed drops.','Fast incline push-up','Heavier ball only if crisp','Fast wall push-up'),
 ex('Sled push','Quads, glutes, calves, trunk',['sled'],'striking grappling team endurance','Builds horizontal force and repeatable conditioning with load adjusted to keep movement quality.',['Keep trunk braced','Drive through whole foot','Use short powerful steps','Maintain steady breathing'],'Excessive load that changes posture or stride.','Light incline treadmill walk','Heavier short pushes','Incline walk'),
 ex('Bike intervals','Aerobic and anaerobic systems',['stationary bike'],'striking grappling motorsport racket team endurance general','Builds repeat-effort conditioning with low impact and measurable work-rest intervals.',['Start with easy warm-up','Keep early intervals repeatable','Recover fully enough to repeat','Cool down gradually'],'All-out intervals without a base or through symptoms.','Easy steady cycling','Add one interval before raising effort','Brisk walk intervals'),
 ex('Incline treadmill walk','Aerobic system, calves, glutes',['treadmill'],'motorsport endurance team general physique women','Builds low-impact aerobic volume at a controlled conversational intensity.',['Start with modest incline','Walk tall','Use a conversational pace','Increase duration gradually'],'Holding rails tightly or forcing steep incline.','Flat brisk walk','Longer walk or modest incline increase','Outdoor brisk walk'),
 ex('Tempo run intervals','Aerobic system, legs',['track','outdoors'],'striking racket team endurance','Builds sustained aerobic power after an easy running base has been established.',['Warm up progressively','Keep pace controlled','Maintain relaxed form','Cool down easily'],'Starting tempo work without a running base or through pain.','Run-walk steady blocks','Longer tempo blocks','Brisk walk intervals'),
 ex('Shoulder controlled articular rotations','Shoulders, scapular control',['none'],'striking grappling motorsport racket climbing general','Develops active shoulder control through a comfortable range.',['Move slowly','Keep ribs quiet','Use a small range first','Avoid shrugging hard'],'Forcing end range or moving through pain.','Small-range shoulder circles','Longer controlled rotations','Small-range shoulder circles'),
 ex('Ankle knee-to-wall rocks','Ankle mobility, calves',['wall'],'striking grappling racket team endurance general','Practises controlled ankle dorsiflexion useful for squatting, landing and running mechanics.',['Keep heel down','Track knee over middle toes','Move gently toward wall','Stay pain-free'],'Heel lifting or forcing a painful stretch.','Short-range ankle rocks','Increase comfortable distance','Seated ankle rocks'),
 ex('Hip flexor mobility lunge','Hip flexors, glutes',['floor'],'striking grappling motorsport racket endurance general','Supports comfortable hip extension for running, stance and seated posture.',['Use a short split stance','Squeeze rear glute lightly','Keep ribs stacked','Shift forward gently'],'Arching lower back or forcing the stretch.','Standing split-stance stretch','Controlled overhead reach','Standing hip extension drill'),
 ex('Hollow-body hold progression','Abdominals, trunk','floor'.split(' '),'striking grappling climbing general physique','Builds anterior trunk endurance while maintaining controlled rib and pelvis position.',['Start with bent knees','Keep lower back gently supported','Breathe steadily','Shorten lever if form changes'],'Holding breath or forcing a long lever.','Dead bug hold','Long-lever hollow hold','Bent-knee dead bug hold'),
 ex('Prone Y-T-W raise','Lower traps, rear delts, rotator cuff',['floor'],'motorsport racket striking climbing physique women','Builds low-load scapular control and upper-back endurance.',['Use light effort','Lift arms without shrugging','Keep neck relaxed','Pause briefly'],'Lifting through pain or using momentum.','Wall slide','Light prone Y-T-W sequence','Standing wall slide'),
 ex('Wall slide','Serratus, upper back, shoulders',['wall'],'motorsport racket striking climbing general','Practises upward scapular movement and comfortable overhead control.',['Keep ribs stacked','Slide only through comfortable range','Reach gently at top','Move slowly down'],'Arching lower back or forcing shoulder range.','Short-range wall slide','Band-resisted wall slide','Seated shoulder flexion slide'),
 ex('Easy rowing machine','Aerobic system, legs, back',['rowing machine'],'grappling endurance team general','Provides controlled aerobic work with coordinated full-body movement.',['Use light leg drive first','Keep sequence legs-body-arms','Recover arms-body-legs','Keep effort conversational'],'Rounding under fatigue or sprinting every interval.','Easy walk or cycle','Longer steady row','Brisk walk')
];

export function getCoachExerciseCatalog(): ReadonlyArray<Exercise> {
  return LIBRARY;
}


export type MuscleExerciseGoal = 'all' | 'strength' | 'hypertrophy' | 'power' | 'conditioning' | 'mobility' | 'stability';
export type MuscleExerciseEquipment = 'all' | 'bodyweight' | 'dumbbell' | 'band' | 'kettlebell' | 'barbell' | 'cable' | 'machine';
export type MuscleExerciseDifficulty = 'all' | 'beginner' | 'advanced';
export type MuscleExerciseSport = 'all' | 'striking' | 'grappling' | 'motorsport' | 'racket' | 'team' | 'endurance' | 'climbing' | 'physique' | 'women' | 'general';

export interface MuscleExerciseFilters {
  equipment?: MuscleExerciseEquipment;
  difficulty?: MuscleExerciseDifficulty;
  sport?: MuscleExerciseSport;
  goal?: MuscleExerciseGoal;
  search?: string;
}

const MUSCLE_TARGET_TERMS: Record<string, RegExp> = {
  'pectoralis-major': /chest|pectoralis|pecs?/i,
  'pectoralis-minor': /chest|pectoralis|shoulder|scapula/i,
  'latissimus-dorsi': /lats?|latissimus|upper back/i,
  trapezius: /traps?|trapezius|upper back|neck/i,
  rhomboids: /rhomboid|upper back|mid back/i,
  'erector-spinae': /erector|lower back|spinal|back/i,
  deltoids: /shoulder|deltoid/i,
  'rotator-cuff': /rotator cuff|shoulder|external rotator/i,
  'biceps-brachii': /biceps|arms?/i,
  'triceps-brachii': /triceps|arms?/i,
  'forearm-flexors-extensors': /forearm|grip|wrist/i,
  'rectus-abdominis': /abs?|abdominal|core/i,
  obliques: /oblique|core/i,
  'transverse-abdominis': /deep core|core|abdominal/i,
  multifidus: /deep back|spinal|core|back/i,
  diaphragm: /breathing|diaphragm/i,
  'gluteus-maximus': /glutes?|gluteus/i,
  'gluteus-medius-minimus': /glutes?|gluteus|hip abductors?/i,
  'hip-flexors': /hip flexor|hips?/i,
  adductors: /adductors?|inner thigh|groin/i,
  quadriceps: /quads?|quadriceps|thighs?|legs?/i,
  hamstrings: /hamstrings?|posterior chain/i,
  'gastrocnemius-soleus': /calves|gastrocnemius|soleus/i,
  'tibialis-anterior': /tibialis|shins?/i,
  'neck-muscles': /neck|cervical/i
};

const EQUIPMENT_FILTER_TERMS: Record<Exclude<MuscleExerciseEquipment, 'all'>, RegExp> = {
  bodyweight: /floor|wall|chair|hand|bodyweight|none|outdoor/i,
  dumbbell: /dumbbell/i,
  band: /band/i,
  kettlebell: /kettlebell/i,
  barbell: /barbell|trap.?bar/i,
  cable: /cable/i,
  machine: /machine|leg press|sled/i
};

const GOAL_ROLES: Record<Exclude<MuscleExerciseGoal, 'all'>, ExerciseRole[]> = {
  strength: ['compound'],
  hypertrophy: ['compound', 'accessory'],
  power: ['power'],
  conditioning: ['conditioning'],
  mobility: ['mobility'],
  stability: ['isometric', 'mobility']
};

const DIFFICULTY_RANK: Record<Exclude<MuscleExerciseDifficulty, 'all'>, number> = {
  beginner: 0, advanced: 1
};

export function getMuscleExerciseRecommendations(
  muscleId: string,
  filters: MuscleExerciseFilters = {}
): ReadonlyArray<Exercise> {
  const muscle = MUSCLE_ANATOMY.find(item => item.id === muscleId);
  if (!muscle) return [];
  const targetTerms = MUSCLE_TARGET_TERMS[muscleId];
  const commonNames = muscle.commonExercises.map(name => name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim());
  const query = (filters.search || '').trim().toLowerCase();
  const equipmentRule = filters.equipment && filters.equipment !== 'all' ? EQUIPMENT_FILTER_TERMS[filters.equipment] : null;
  const maxDifficulty = filters.difficulty && filters.difficulty !== 'all' ? DIFFICULTY_RANK[filters.difficulty] : 1;
  const goalRoles = filters.goal && filters.goal !== 'all' ? GOAL_ROLES[filters.goal] : null;
  return LIBRARY.filter(exercise => {
    const exerciseName = exercise.name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const exactCommonMatch = commonNames.some(name => name === exerciseName || name.includes(exerciseName) || exerciseName.includes(name));
    const muscleMatch = Boolean(targetTerms?.test(exercise.muscles)) || exactCommonMatch;
    if (!muscleMatch) return false;
    if (equipmentRule && !exercise.equipment.some(tag => equipmentRule.test(tag))) return false;
    if (filters.difficulty && filters.difficulty !== 'all' && DIFFICULTY_RANK[exercise.level] > maxDifficulty) return false;
    if (filters.sport && filters.sport !== 'all' && !exercise.groups.includes(filters.sport)) return false;
    if (goalRoles && !goalRoles.includes(exercise.role)) return false;
    if (query && ![exercise.name, exercise.muscles, exercise.equipment.join(' '), exercise.groups.join(' '), exercise.why].join(' ').toLowerCase().includes(query)) return false;
    return true;
  }).sort((a, b) => {
    const aExact = commonNames.includes(a.name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()) ? 1 : 0;
    const bExact = commonNames.includes(b.name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()) ? 1 : 0;
    return bExact - aExact || a.name.localeCompare(b.name);
  });
}

export function getCoachExerciseCatalogSummary() {
  const movementPatterns = LIBRARY.reduce<Record<string, number>>((counts, exercise) => {
    counts[exercise.pattern] = (counts[exercise.pattern] || 0) + 1;
    return counts;
  }, {});
  const sportGroups = LIBRARY.reduce<Record<string, number>>((counts, exercise) => {
    exercise.groups.forEach(group => { counts[group] = (counts[group] || 0) + 1; });
    return counts;
  }, {});
  return { total: LIBRARY.length, movementPatterns, sportGroups };
}
const SPORT_GROUPS = [
 {id:'striking',terms:['boxing','muay','kickboxing','karate','taekwondo','striking'],label:'Striking',priority:['Medicine-ball rotational throw','Goblet squat','Romanian deadlift','Bulgarian split squat','Pull-up / lat pulldown','Push-up','Pallof press','Face pull / band pull-apart','Neck isometric holds','Wrist curl and reverse curl','Jump rope','Hip 90/90 mobility']},
 {id:'grappling',terms:['bjj','jiu','wrestling','judo','mma','sambo','grappling'],label:'Grappling',priority:['Pull-up / lat pulldown','Single-arm dumbbell row','Romanian deadlift','Kettlebell swing','Goblet squat','Walking lunge','Hip thrust / glute bridge','Turkish get-up','Farmer carry','Dead hang / towel hang','Copenhagen plank','Neck isometric holds']},
 {id:'motorsport',terms:['kart','motorsport','racing','circuit','rally','drifting','motorcycle','simulator'],label:'Motorsport',priority:['Neck isometric holds','Farmer carry','Wrist curl and reverse curl','Plank / side plank','Pallof press','Bird dog','Romanian deadlift','Single-arm dumbbell row','Goblet squat','Calf raise','Zone 2 cycling or brisk walk','Thoracic rotations']},
 {id:'racket',terms:['padel','tennis','badminton','squash','table tennis','racket','racquet'],label:'Racket sports',priority:['Lateral lunge','Skater jump / lateral bound','Bulgarian split squat','Step-up','Romanian deadlift','Medicine-ball rotational throw','Pallof press','Band external rotation','Face pull / band pull-apart','Calf raise','Running intervals','Thoracic rotations']},
 {id:'team',terms:['football','soccer','futsal','basketball','volleyball','rugby','handball','cricket','netball','team sport'],label:'Team sports',priority:['Trap-bar deadlift','Goblet squat','Nordic hamstring curl progression','Copenhagen adductor progression','Bulgarian split squat','Skater jump / lateral bound','Step-up','Calf raise','Face pull / band pull-apart','Plank / side plank','Running intervals','Zone 2 cycling or brisk walk']},
 {id:'endurance',terms:['running','runner','marathon','5k','10k','cycling','cyclist','swimming','triathlon','rowing','endurance'],label:'Endurance sports',priority:['Goblet squat','Romanian deadlift','Step-up','Single-leg Romanian deadlift','Calf raise','Hip thrust / glute bridge','Plank / side plank','Dead bug','Zone 2 cycling or brisk walk','Running intervals','Swimming technique intervals','Band external rotation']},
 {id:'climbing',terms:['climbing','bouldering','mountaineering'],label:'Climbing',priority:['Pull-up / lat pulldown','Single-arm dumbbell row','Dead hang / towel hang','Farmer carry','Plank / side plank','Dead bug','Hip 90/90 mobility','Band external rotation','Wrist curl and reverse curl','Step-up']},
 {id:'other',terms:['golf','ski','crossfit','functional fitness','hiking','walking','equestrian','sailing','yoga','pilates','dance','aerobics'],label:'Other sport and movement',priority:['Medicine-ball rotational throw','Hip 90/90 mobility','Thoracic rotations','Goblet squat','Romanian deadlift','Lateral lunge','Step-up','Calf raise','Plank / side plank','Bird dog','Zone 2 cycling or brisk walk']}
];
const findExercise=(name:string)=>LIBRARY.find(e=>e.name===name);
const selectExercises=(names:string[],equipment:string,injuries:string,limit:number)=>{
 const equip=equipment.toLowerCase();
 const noGear=/bodyweight only|no equipment|none|outdoors/.test(equip);
 const homeBasics=/home basics|basic home|bands and dumbbells/.test(equip);
 const fullGym=/full gym|all equipment|gym/.test(equip);
 const weightsOnly=/weights only|free weights/.test(equip);
 const mixed=/bodyweight\s*\+\s*weights|mixed/.test(equip);
 const normalise=(value:string)=>{const text=value.toLowerCase().replace(/_/g,' ');return text.endsWith('s')?text.slice(0,-1):text;};
 const weightTags=['dumbbell','kettlebell','barbell','cable','machine','bench','pull-up bar','resistance band','band'];
 const bodyweightTags=['floor','wall','chair','hand','outdoor'];
 const available=(e:Exercise)=>{
   const tags=e.equipment.map(normalise);
   const hasEquipment=fullGym || tags.includes('none') ||
     (weightsOnly && tags.some(tag=>weightTags.includes(tag))) ||
     (mixed && tags.some(tag=>weightTags.includes(tag)||bodyweightTags.includes(tag))) ||
     tags.some(tag=>equip.includes(tag) || (homeBasics && ['floor','wall','chair','hand','dumbbell','bench','resistance band','band','step'].includes(tag)) ||
       (noGear && bodyweightTags.includes(tag)));
   return hasEquipment && isExerciseSuitableForLimitations(e.name,e.muscles,e.pattern,injuries);
 };
 const planned=names.map(findExercise).filter((e):e is Exercise=>!!e);
 const chosen:Exercise[]=[];
 for(const exercise of planned){
   if(chosen.some(item=>item.id===exercise.id)) continue;
   if(available(exercise)){ chosen.push(exercise); continue; }
   const related=LIBRARY.filter(candidate=>
     candidate.id!==exercise.id &&
     candidate.pattern===exercise.pattern && candidate.role===exercise.role &&
     candidate.groups.some(group=>exercise.groups.includes(group) || group==='general') &&
     !chosen.some(item=>item.id===candidate.id) &&
     available(candidate)
   ).sort((a,b)=>Number(b.role===exercise.role)-Number(a.role===exercise.role));
   if(related[0]) chosen.push({...related[0],substitutionFor:exercise.name});
 }
 return selectDiverseExercises(chosen,e=>e.name,limit);
};
const fmt=(e:Exercise,level:string)=>{
 const prescription=prescribeExercise(e.name,(level==='advanced'?'advanced':'beginner') as ProgrammingLevel);
 return `• ${e.name} — ${e.muscles} [${prescription.role}]\n  ${prescription.sets} sets × ${prescription.reps} | Rest: ${prescription.rest} | Effort: ${prescription.effort}\n  Execution: ${prescription.execution}\n  Progression: ${prescription.progression}\n  ${e.substitutionFor?`Substitute for: ${e.substitutionFor} — selected to preserve the movement pattern with available equipment and current filters.`:''}\n  Cues: ${e.cues.join('; ')}.\n  Avoid: ${e.avoid}\n  Why: ${e.why}\n  Easier: ${e.easier} | Harder: ${e.harder} | Home: ${e.home}\n  Photo: https://www.google.com/search?tbm=isch&q=${encodeURIComponent(e.name+' proper form')}\n  Video: https://www.youtube.com/results?search_query=${encodeURIComponent(e.name+' proper form')}`;
};
const warmup=(sport:string)=>sport==='motorsport'?'5 min easy cycle, shoulder and thoracic mobility, gentle neck isometrics, wrist and grip warm-up.':sport==='racket'?'3 min easy movement, ankle rocks, hip mobility, lateral shuffles, split-step practice, band external rotations.':sport==='striking'?'3 min easy skipping or march, hip 90/90, thoracic rotations, scapular activation, progressive shadowboxing.':sport==='grappling'?'Easy movement, hip escapes and technical stand-ups, shoulder activation, hip mobility and progressive grip warm-up.':sport==='endurance'?'5 min easy walk or cycle, ankle rocks, leg swings, glute activation and gradual pace build.':'5 min easy movement, joint mobility, glute and trunk activation, then 2 lighter practice sets.';
const conditioning=(sport:string)=>sport==='other'?'Easy skill practice or low-impact conditioning 20-30 min; for hiking build walking duration gradually, for golf add controlled trunk rotation and mobility.':sport==='motorsport'?'Zone 2 cycling/walking 20-40 min at conversational effort; reaction drills 5-8 min.':sport==='striking'?'Shadowboxing or bag: 3 min controlled work / 1 min easy × 4-6 rounds; add easy cycle 15-20 min on a separate day.':sport==='grappling'?'Technical drilling or controlled rounds; start 3-4 × 3-5 min with full recovery. Add one easy aerobic session weekly.':sport==='racket'?'Footwork intervals: 15-20 sec controlled lateral movement / 40 sec easy × 6-8; keep landings quiet.':sport==='team'?'Short acceleration and change-of-direction drills only when fresh; add 15-25 min easy aerobic work.':sport==='endurance'?'Mostly conversational Zone 2. Add only one controlled interval session after an aerobic base is established.': '20-30 min brisk walk, easy cycling or swimming at a pace where you can speak in sentences.';
const resolveSport=(focus:string)=>{
 const f=focus.toLowerCase();
 return SPORT_GROUPS.find(g=>g.terms.some(t=>f.includes(t)))?.id || 'general';
};
const physiqueNames=(focus:string,category:string)=>{
 const f=focus.toLowerCase();
 if(category==='women' || /glute|hourglass|curve/.test(f)) return ['Hip thrust / glute bridge','Romanian deadlift','Bulgarian split squat','Hip abduction','Cable or band kickback','Goblet or sumo squat','Lateral raise','Single-arm dumbbell row','Dead bug','Step-up'];
 if(/powerlift|strength|strong/.test(f)) return ['Goblet squat','Romanian deadlift','Dumbbell bench press','Single-arm dumbbell row','Pull-up / lat pulldown','Hip thrust / glute bridge','Plank / side plank'];
 if(/fat|cut|lose/.test(f)) return ['Goblet box squat','Push-up','Single-arm dumbbell row','Romanian deadlift','Step-up','Glute bridge','Dead bug','Farmer carry'];
 if(/calisthenic|bodyweight/.test(f)) return ['Push-up','Pull-up / lat pulldown','Goblet squat','Walking lunge','Glute bridge','Plank / side plank','Dead hang / towel hang'];
 return ['Dumbbell bench press','Single-arm dumbbell row','Goblet squat','Romanian deadlift','Lat pulldown','Lateral raise','Hip thrust / glute bridge','Dead bug'];
};
const safety=(p:CoachInput)=>{
 const flags:string[]=[];
 if(Number(p.age)>0 && Number(p.age)<16) flags.push('Under 16: do not use a loaded independent programme. Involve a parent and qualified youth coach; keep activity light and skill-focused.');
 if(Number(p.age)>=16 && Number(p.age)<18) flags.push('Age 16-17: use technique-first training, moderate loads, no maximum lifts or restrictive dieting, and involve an adult or qualified coach.');
 if(/chest pain|faint|passed out|severe breath|heart condition|recent surgery/i.test(p.injuries)) flags.push('Screening flag: get medical clearance before training. Do not generate a hard training plan until cleared.');
 if(/pregnan|postpartum|after birth|c-section/i.test(p.womenContext+' '+p.injuries)) flags.push('Pregnancy/postpartum: proceed only with clinician clearance. Use symptom-aware, low-risk activity and stop for warning signs.');
 if(/missed period|stress fracture|constant fatigue|frequent illness|very low food/i.test(p.womenContext+' '+p.extra)) flags.push('Possible low energy availability / RED-S warning signs: stop pushing training load and seek a doctor or sports dietitian.');
 if(p.injuries.trim()) flags.push('Limitations were reported. The exercise list is filtered conservatively by the words supplied; this is not a clinical assessment. Get a physiotherapist or clinician to clear persistent pain.');
 return flags;
};
const macrosMealSuggestions=()=>{
 const choices=macrosMenu.filter(m=>m.category!=='Snacks').map(m=>{
   const serving=m.servings.find(x=>x.is_default)||m.servings[0];
   return {name:m.name_en,grams:serving.grams,calories:Math.round(m.per100g.calories*serving.grams/100),protein:Math.round(m.per100g.protein*serving.grams/100)};
 }).sort((a,b)=>b.protein-a.protein).slice(0,3);
 return choices.map(m=>`${m.name} (${m.grams} g): about ${m.calories} kcal, ${m.protein} g protein`).join('\n');
};
const protein=(p:CoachInput)=>{
 const w=Number(p.weight); if(!w || w<25 || w>350) return 'Set a realistic protein target from your measured body weight; no precise target is calculated because weight was not supplied.';
 const goal=p.mealGoal.toLowerCase();
 const range=/muscle|bulk|gain/.test(goal)?[1.6,2.2]:/fat|cut|loss/.test(goal)?[1.6,2.0]:[1.2,1.6];
 return `Protein guide: about ${Math.round(w*range[0])}-${Math.round(w*range[1])} g/day (${range[0]}-${range[1]} g/kg), spread over 3-5 meals. This is a general range, not a medical prescription.`;
};
export function generateCoachResponse(p:CoachInput,mode:CoachMode,request:string):string {
 const focus=p.focus.trim()||'general fitness';
 const pregnancyMode=/pregnan|postpartum|after birth|c-section/i.test(p.womenContext+' '+p.injuries);
 const cleared=/cleared|clearance|approved by (my )?(doctor|midwife|clinician)/i.test(p.extra+' '+request);
 const teenMode=Number(p.age)>=16&&Number(p.age)<18;
 const level=pregnancyMode||teenMode?'beginner':p.level;
 const days=Math.max(1,Math.min(teenMode?3:7,Number(p.days)||3));
 const minutes=Math.max(20,Number(p.minutes)||45);
 const sport=resolveSport(focus), flags=safety(p);
 if(flags.some(f=>f.startsWith('Screening flag')) || (Number(p.age)>0&&Number(p.age)<16)) return `SAFETY FIRST\n\n${flags.join('\n\n')}\n\nFor now, choose gentle everyday movement only after appropriate clearance. This plan is general guidance, not medical advice. Stop if you feel sharp pain, dizziness, or chest discomfort, and consult a professional if unsure.`;
 if(pregnancyMode&&!cleared) return `PREGNANCY / POSTPARTUM SAFETY\n\nYour MACROS programme requires clearance from your doctor or midwife before generating a training plan. Please do not use a standard strength or sport programme for this situation. Once your clinician has cleared activity, enter that confirmation in the optional details so the coach can use the conservative return-to-training guidance.\n\nThis is general information, not medical advice.`;
 if(/missed period|stress fracture|constant fatigue|frequent illness|food guilt|compensatory exercise|extreme restriction|purge|underweight/i.test(p.womenContext+' '+p.extra+' '+request)) return `RECOVERY AND HEALTH FIRST\n\nThe details entered may indicate low energy availability or an unhealthy relationship with food or exercise. MACROS Coach will not increase training load or provide aggressive body-composition targets from this information. Pause hard training and speak with a doctor or sports dietitian. A gentle, comfortable movement routine may be appropriate after professional guidance.`;
 if(mode==='checkin'){
   const t=request.toLowerCase(); let assessment='',adjustment='',next='';
   if(/pain|sharp|injur/.test(t)){assessment='Pain reported: do not load the painful movement.';adjustment='Stop that exercise and use a pain-free alternative only if comfortable. Seek professional assessment if pain persists.';next='Hold the rest of the plan; do not progress until symptoms settle and you are cleared.';}
   else if(/sore|fatigue|tired|poor sleep|stress|missed|hard|exhaust/.test(t)){assessment='Recovery or consistency is currently the limiting factor.';adjustment='Hold or reduce weekly volume by 20-40% for one week; prioritise sleep, food and manageable sessions.';next='Repeat the current loads or use a lighter recovery week. Do not double sessions to catch up.';}
   else if(/easy|light|4 rir|four reps/.test(t)){assessment='Current workload appears manageable and may be below the intended effort.';adjustment='If technique was stable and recovery is good, add 1-2 reps or 2.5-5% load.';next='Increase one variable only; keep 1-3 reps in reserve.';}
   else {assessment='If most sessions were completed, soreness was manageable and energy was good, a small progression is appropriate.';adjustment='Add 1-2 reps per set or 2.5-5% load while keeping technique consistent.';next='Progress gradually and reassess next week.';}
   return `WEEKLY CHECK-IN\n\nASSESSMENT\n${assessment}\n\nADJUSTMENTS\n${adjustment}\n\nNEXT WEEK\n${next}\n\nNUTRITION TWEAKS\nKeep protein consistent. Add carbohydrates around harder sessions; maintain hydration and 7-9 hours sleep where possible. If weight is changing faster than 1% per week during fat loss, ease the deficit.\n\nMOTIVATION\nConsistency and recoverability beat one perfect week.`;
 }
 if(mode==='swap'){
   const t=request.toLowerCase();
   const map:[RegExp,string][]=[
    [/squat/,'Goblet squat → box squat or leg press; if knee discomfort, try a comfortable sit-to-stand or glute bridge.'],
    [/deadlift|rdl|hinge/,'Deadlift → Romanian deadlift, hip thrust or glute bridge. Use a supported hip hinge if learning.'],
    [/bench|chest press/,'Barbell bench → dumbbell press, incline push-up or machine press.'],
    [/overhead|shoulder press/,'Overhead press → landmine press, neutral-grip press or lateral raise if pain-free.'],
    [/pull.?up/,'Pull-up → lat pulldown, band-assisted pull-up or inverted row.'],
    [/lunge/,'Lunge → supported split squat, low step-up or leg press.'],
    [/knee/,'For knee-sensitive sessions: box squat to comfortable depth, glute bridge, low step-up, hamstring curl, calf raise or cycling—only if pain-free.'],
    [/shoulder/,'For shoulder-sensitive sessions: landmine press, neutral-grip press, supported row and light face pull—only if pain-free.'],
    [/wrist/,'For wrist-sensitive sessions: neutral-grip dumbbell work, handles or forearm plank; avoid painful wrist extension.'],
    [/equipment|home|no gear/,'No equipment: bodyweight squat, split squat, incline push-up, backpack row, glute bridge, dead bug and plank. Use slow tempo or pauses for progression.']
   ];
   const hit=map.find(([re])=>re.test(t));
   return `EXERCISE SWAP\n\n${hit?hit[1]:'Tell me the exercise name and whether the issue is equipment, pain, difficulty or preference. The swap must keep the same movement pattern and target.'}\n\nKeep the replacement pain-free and use a similar effort, not necessarily the same load.`;
 }
 if(mode==='explain'){
   const t=request.toLowerCase();
   const muscleMatches=searchMuscleAnatomy(request);
   const termMatches=searchTrainingTerms(request);
   if(/muscle|anatom|تشريح|عضلة|عضلات|pector|quadricep|hamstring|glute|latissimus|deltoid|bicep|tricep|calf|oblique/i.test(t)){
     const matches=(muscleMatches.length?muscleMatches:MUSCLE_ANATOMY).slice(0,8);
     return `MACROS MUSCLE ANATOMY | تشريح العضلات\n\n${matches.length?matches.map(m=>`${m.name} — ${m.arabic} [${m.region}]\nFunction: ${m.function}\nالوظيفة: ${m.arabicFunction}\nExercises: ${m.commonExercises.join(', ')}`).join('\n\n'):'No exact muscle match. Try a muscle name or region such as chest, back, shoulders, arms, core, glutes or legs.'}\n\nReference entries: ${MUSCLE_ANATOMY.length} muscles and muscle groups.`;
   }
   if(/term|glossary|مصطلح|مصطلحات|concentric|eccentric|isometric|rom|rir|rpe|hypertrophy|planes|plane of motion/i.test(t)){
     const matches=(termMatches.length?termMatches:TRAINING_TERMS).slice(0,12);
     return `MACROS TRAINING TERMINOLOGY | مصطلحات التدريب\n\n${matches.length?matches.map(term=>`${term.term} — ${term.arabic}\n${term.meaning}\nExample: ${term.example}`).join('\n\n'):'No exact term match. Try ROM, RIR, RPE, hypertrophy, progressive overload, concentric, eccentric or isometric.'}\n\nReference entries: ${TRAINING_TERMS.length} terms.`;
   }
   const answers:[RegExp,string][]=[
    [/\brir\b|reps in reserve/,'RIR means reps in reserve: how many good-quality reps you could still do at the end of a set. 2 RIR means you stop when about two clean reps remain.'],
    [/\brpe\b|effort/,'RPE is effort on a 1-10 scale. RPE 7 feels like you could do about three more reps; RPE 9 leaves about one.'],
    [/deload|recovery week/,'A deload is a planned easier week. Reduce sets or total volume by about 30-50% while keeping movement quality. Use it when fatigue builds or every 4-8 weeks.'],
    [/protein/,'General protein ranges from the MACROS guide: maintenance 1.2-1.6 g/kg/day; muscle gain 1.6-2.2; fat loss 1.6-2.4. Individual needs vary.'],
    [/cardio|fat loss/,'Cardio supports heart health and energy expenditure; keep resistance training to preserve strength and muscle. Start with 2-3 manageable 20-40 minute sessions and build gradually. No spot reduction.'],
    [/creatine|supplement/,'Supplements are optional, not required. The source guide lists creatine monohydrate 3-5 g/day as an option for healthy adults; check suitability with a clinician if you have a condition or take medication. Avoid steroids, SARMs and fat burners.'],
    [/sleep/,'The MACROS guide recommends 7-9 hours where possible. Keep a consistent schedule and reduce training volume if sleep and recovery are persistently poor.']
   ];
   const hit=answers.find(([re])=>re.test(t));
   return `MACROS COACH\n\n${hit?hit[1]:'Based on the MACROS coaching framework: prioritise progressive training, appropriate recovery, gradual load changes and food that supports the goal. Tell me the exact exercise, sport or issue and I can apply the relevant programme rules.'}\n\n${protein(p)}`;
 }
 const names=pregnancyMode?['Sit-to-stand','Glute bridge','Bird dog and glute bridge circuit','Thoracic rotations','Hip 90/90 mobility','Supported single-leg balance']:p.category==='general'?['Cat-cow and ankle rocks','Thoracic rotations','Hip 90/90 mobility','Bird dog and glute bridge circuit','Sit-to-stand','Supported single-leg balance','Neck and shoulder mobility']:sport==='general'?physiqueNames(focus,p.category):SPORT_GROUPS.find(g=>g.id===sport)!.priority;
 const requestedExerciseCount=Math.min(6,Math.max(3,Math.floor((minutes-15)/8)));
 const available=selectExercises(names,pregnancyMode?'Bodyweight only':p.equipment,p.injuries,requestedExerciseCount);
 const limitationRegions=detectLimitationRegions(p.injuries);
 const trainingDays=Math.min(days,7);
 const sessionCount=pregnancyMode?Math.min(trainingDays,3):p.category==='sport'?Math.min(trainingDays,level==='beginner'?2:4):Math.min(trainingDays,trainingDays<=3?trainingDays:Math.min(5,trainingDays));
 const programmingSport:CoachSport = p.category!=='sport' ? 'general' : (['striking','grappling','motorsport','racket','team','endurance','climbing','other'].includes(sport)?sport as CoachSport:'general');
 const blueprint=buildWeeklyBlueprint(programmingSport,trainingDays,minutes,level,sessionCount);
 const schedule=blueprint.map(s=>({
   day:s.day,
   focus:`${s.title} — ${s.emphasis}`,
   type:s.kind==='recovery'?'recovery':s.kind,
   durationMinutes:s.durationMinutes,
   rationale:s.rationale
 }));
 const why=p.category==='sport'? `Your ${focus} plan prioritises the physical qualities listed in the MACROS ${sport==='general'?'general fitness':SPORT_GROUPS.find(g=>g.id===sport)?.label||'sport'} programme. Strength supports sport practice; it does not replace technical sessions. Sessions are limited by your ${level} level and ${days}-day schedule.`:`Your programme is built around ${focus}, your ${level} experience, ${days} available days and the equipment you selected. It combines progressive resistance work with recovery and cardio rather than relying on one training style.`;
 let out=`YOUR MACROS PROGRAMME\n\n1. WHY THIS PLAN FITS\n${why}\n\n2. WEEKLY OVERVIEW\n${schedule.map(s=>`Day ${s.day}: ${s.focus} — ${s.durationMinutes} min`).join('\n')}\n\n3. TRAINING SESSIONS\n`;
 if (/triathlon|ironman|70\.3|half ironman|triathlete/i.test(focus.toLowerCase())) {
   out += `\nTRIATHLON-SPECIFIC PROGRAMMING\n\nSWIM: Combine technique, relaxed aerobic lengths and controlled CSS-based intervals. Practise open-water sighting and calm starts when safe and supervised.\nBIKE: Build the aerobic base with conversational Zone 2 rides. Add threshold or VO₂-focused intervals only when recovery and training history support them. Track power/FTP if available, otherwise use perceived effort.\nRUN: Keep most running easy. Add threshold or faster intervals selectively, with long-run duration increased gradually.\nBRICK SESSIONS: Pair a bike with a short, controlled transition run. Begin with 10-15 minutes off the bike and extend only when recovery is good. Practise T1/T2 routines.\n\nBEGINNER EMPHASIS: Start with one or two sessions per discipline according to the available days, prioritise swim technique and consistent easy aerobic work, and introduce short bricks gradually. Keep hard sessions limited and avoid increasing swim, bike and run volume simultaneously.\nADVANCED EMPHASIS: Coordinate multiple swim, bike and run sessions across the week, with a planned long ride, long run, one or two quality sessions and a race-specific brick as appropriate. Separate demanding run sessions from the longest bike/run days and retain strength work only where it does not compromise key endurance sessions.\n\nSEASON STRUCTURE: Foundation → base → build → race-specific preparation → taper → recovery. Use a shorter taper for shorter events and a longer, individualized taper for longer-distance races. Race-day pacing, hydration and carbohydrate practice should be rehearsed during training. In Bahrain heat, build heat exposure cautiously and plan fluids/electrolytes based on sweat loss and conditions.\n\nRace distance options: Super Sprint (400 m / 10 km / 2.5 km), Sprint (750 m / 20 km / 5 km), Olympic (1.5 km / 40 km / 10 km), 70.3 (1.9 km / 90 km / 21.1 km), and full distance (3.8 km / 180 km / 42.2 km).\n`;
 }
 if(available.length<requestedExerciseCount){
   out+=`\nEXERCISE SAFETY / SUBSTITUTIONS\nMACROS selected ${available.length} suitable exercises from ${requestedExerciseCount} requested. ${available.length===0?'No exercise in the selected programme passed the current equipment and limitation filters. Do not force a substitute; seek a qualified coach or clinician to review the limitation and select an appropriate option.':'Some movements were omitted because no suitable same-pattern alternative was available for the equipment and limitations entered.'}\n`;
 }
 if(limitationRegions.length) out+=`\nLIMITATION FILTER\nThe following areas were detected in your notes: ${limitationRegions.join(', ')}. Matching movement patterns are conservatively withheld. This keyword filter is not a diagnosis or medical clearance; only use pain-free movements cleared by an appropriate professional.\n`;
 for(const s of schedule){
   if(s.type==='recovery'){out+=`\nDAY ${s.day} — RECOVERY / SPORT PRACTICE\n${s.rationale}\nDo your normal technical sport session if scheduled. Otherwise choose ${conditioning(sport)}\nFinish with 5 min easy movement and mobility.\n`;continue;}
   if(s.type==='conditioning'){out+=`\nDAY ${s.day} — ${s.focus.toUpperCase()}\n${s.rationale}\nWarm-up: 5-8 min easy movement.\nConditioning: ${pregnancyMode?'Comfortable talk-test walk or cycling, only if symptom-free.':conditioning(sport)}\nKeep the effort controlled; this session is not another heavy strength day.\nCool-down: 5 min easy movement.\n`;continue;}
   const exerciseCount=s.type==='prehab'?Math.min(3,available.length):Math.min(5,available.length);
   const rotated=selectExerciseRotation(available,s.day-1,exerciseCount);
   out+=`\nDAY ${s.day} — ${s.focus.toUpperCase()}\n${s.rationale}\nWarm-up (8-10 min): ${pregnancyMode?'Easy walk, comfortable joint mobility and relaxed breathing.':warmup(sport)}\nMain work:\n${rotated.map(e=>fmt(e,s.type==='prehab'?'beginner':level)).join('\n\n')}\nConditioning: ${pregnancyMode?'Easy walk or stationary cycling at a comfortable talk-test pace, only if symptom-free.':conditioning(sport)}\nCool-down (5 min): easy walk and gentle hip, calf, chest or thoracic mobility; no forced stretching.\n`;
 }
 const womenNote=p.category==='women' || p.sex==='Female'?'\nWOMEN’S MODIFIERS\nUse the same progressive strength principles. Add landing, single-leg, hamstring and hip-control work for relevant court/field sports. Cycle-related changes are optional and symptom-led, never rigid phase rules. Pregnancy/postpartum requires clinician clearance.':'';
 out+=`\n4. DAILY ACTIVITY\nUse your chosen cardio preference (${p.cardio}) on recovery days. Start with a comfortable daily walking target and build gradually; avoid adding hard conditioning on top of every sport session.\n\n5. FOUR-WEEK PROGRESSION\n${buildFourWeekProgression(level,/pain|sore|fatigue|tired|poor sleep|stress|exhaust/i.test(request)?'poor':'average').map(w=>`Week ${w.week} — ${w.phase.toUpperCase()}: ${w.instruction} Volume guide: ${Math.round(w.volumeMultiplier*100)}% of normal. Effort: ${w.effort}.`).join('\n')}\n\n6. TRACKING\nRecord load × reps, sessions completed, session effort, sleep, soreness, energy and weekly body-weight average only if useful to your goal. Review trends over several weeks, not one day.\n\n7. MISSED SESSION\nDo not double up. Resume on the next scheduled day. After two or more weeks away, repeat the last week with slightly lower loads.\n\n8. RECOVERY AND NUTRITION\n${protein(p)}\nHave carbohydrate plus moderate protein 1-3 hours before training. After training, aim for 20-40 g protein with carbohydrates within about 2 hours. Baseline fluids: roughly 30-40 ml/kg/day, more with Bahrain heat and sweat. Sleep 7-9 hours. MACROS meal ideas from our current menu:\n${macrosMealSuggestions()}\nThese recipe values are launch estimates, not verified lab values. Check your current serving and ingredients in the food tracker. Browse: https://macrosbh.com/menu.html\n${womenNote}\n\n9. SAFETY\n${flags.length?flags.join('\n'):'No limitations were entered. Increase training load gradually and stop for unusual symptoms.'}\n\nThis plan is general guidance, not medical advice. Stop if you feel sharp pain, dizziness, or chest discomfort, and consult a professional if unsure.\n\nNext: use Weekly check-in to adapt the plan, or Exercise swap to replace a movement.`;
 return out;
}
