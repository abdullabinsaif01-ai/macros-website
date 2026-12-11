import { exerciseLibrary, type ExerciseDefinition } from './exercises';

export type ProgramLevel = 'beginner' | 'intermediate' | 'advanced';
export type ProgramGoal = 'general-fitness' | 'sport-performance' | 'strength' | 'endurance' | 'fat-loss' | 'mobility';
export type ProgramSport = 'General fitness' | 'Football' | 'Futsal' | 'Basketball' | 'Volleyball' | 'Tennis' | 'Padel' | 'Badminton' | 'Racket sports' | 'Striking sports' | 'Grappling sports' | 'Team sports' | 'Endurance sports' | 'Swimming' | 'Running' | 'Cycling' | 'Boxing' | 'Karting' | 'Motorsport';
export type AthleteStyle = 'balanced' | 'brock-lesnar' | 'ale-galan' | 'rafael-nadal' | 'floyd-mayweather' | 'usain-bolt';

export interface ProgramInput {
  sport: ProgramSport;
  goal: ProgramGoal;
  level: ProgramLevel;
  days: number;
  minutes: number;
  equipment: 'bodyweight' | 'basic' | 'gym';
  athleteStyle: AthleteStyle;
}
export interface ProgramExercise {
  id: string;
  sets: number;
  reps: string;
  restSeconds: number;
  coaching: string;
}
export interface ProgramSession {
  day: number;
  title: string;
  focus: string;
  duration: number;
  strengthMinutes: number;
  circuitRounds: number;
  stationRestSeconds: number;
  roundRestSeconds: number;
  warmup: string[];
  strength: ProgramExercise[];
  conditioning: string;
  cooldown: string[];
  recovery: string;
}
export interface GeneratedProgram {
  version: 1;
  input: ProgramInput;
  title: string;
  summary: string;
  sportFocus: string;
  styleName: string;
  styleDescription: string;
  weeklySessions: ProgramSession[];
  recoveryDays: string;
  equipmentGuidance: string;
  goalGuidance: string;
  progression: string[];
  researchLinks: { label: string; description: string; url: string }[];
  generatedAt: string;
  status: 'active';
}

const sportProfiles: Record<ProgramSport, { focus: string; strength: string[]; conditioning: string }> = {
  'General fitness': { focus: 'Full-body strength, movement quality and balanced aerobic fitness', strength: ['bodyweight-squat','hip-hinge','incline-push-up','glute-bridge','bird-dog','calf-raise'], conditioning: 'Brisk walking, cycling or swimming at a pace where you can still speak in short sentences.' },
  Football: { focus: 'Single-leg strength, acceleration mechanics, lateral movement and aerobic repeatability', strength: ['bodyweight-squat','reverse-lunge','hip-hinge','calf-raise','single-leg-balance','lateral-shuffle'], conditioning: 'Controlled run/walk intervals or easy aerobic running. Keep fast efforts short and technically clean.' },
  Futsal: { focus: 'Change-of-direction control, single-leg strength, lower-leg capacity and repeat-effort fitness', strength: ['bodyweight-squat','reverse-lunge','calf-raise','single-leg-balance','lateral-shuffle','glute-bridge'], conditioning: 'Short, controlled shuttle or brisk-walk intervals with full recovery between efforts.' },
  Basketball: { focus: 'Lower-body strength, balance, lateral movement and repeat-effort conditioning', strength: ['bodyweight-squat','reverse-lunge','hip-hinge','calf-raise','single-leg-balance','lateral-shuffle'], conditioning: 'Low-impact bike, brisk walking or controlled court movement intervals.' },
  Volleyball: { focus: 'Leg strength, trunk control, balance and shoulder-friendly conditioning', strength: ['bodyweight-squat','hip-hinge','reverse-lunge','bird-dog','calf-raise','single-leg-balance'], conditioning: 'Easy cycling, brisk walking or controlled court movement intervals.' },
  Tennis: { focus: 'Lateral movement, rotational control, single-leg strength and aerobic recovery', strength: ['reverse-lunge','lateral-shuffle','single-leg-balance','open-book-rotation','hip-hinge','calf-raise'], conditioning: 'Alternate easy aerobic work with short controlled side-to-side movement bouts; recover fully between bouts.' },
  Padel: { focus: 'Lateral movement, rotational mobility, balance and lower-body strength', strength: ['reverse-lunge','lateral-shuffle','single-leg-balance','open-book-rotation','glute-bridge','calf-raise'], conditioning: 'Easy aerobic work and brief controlled court movement intervals with adequate recovery.' },
  Badminton: { focus: 'Balance, controlled lunging, lateral movement and aerobic repeatability', strength: ['reverse-lunge','single-leg-balance','lateral-shuffle','calf-raise','open-book-rotation','glute-bridge'], conditioning: 'Short low-to-moderate intensity footwork intervals, keeping landings quiet and movement controlled.' },
  Swimming: { focus: 'General strength, trunk control, hip mobility and aerobic swim capacity', strength: ['hip-hinge','glute-bridge','bird-dog','dead-bug','bodyweight-squat','open-book-rotation'], conditioning: 'Relaxed technique-focused swimming intervals with generous rest.' },
  Running: { focus: 'Lower-body strength, calf capacity, trunk control and gradual aerobic development', strength: ['bodyweight-squat','hip-hinge','glute-bridge','calf-raise','reverse-lunge','dead-bug'], conditioning: 'Easy conversational-pace running or run/walk intervals. Increase total time gradually.' },
  Cycling: { focus: 'Hip and trunk strength, single-leg control and aerobic cycling endurance', strength: ['hip-hinge','glute-bridge','bodyweight-squat','bird-dog','calf-raise','dead-bug'], conditioning: 'Steady cycling at a conversational pace. Add moderate intervals only after easy volume feels comfortable.' },
  Boxing: { focus: 'Whole-body strength, trunk control, hip mobility and aerobic base', strength: ['bodyweight-squat','hip-hinge','reverse-lunge','dead-bug','open-book-rotation','glute-bridge'], conditioning: 'Controlled shadowboxing, brisk walking or cycling. This plan does not prescribe sparring.' },
  Karting: { focus: 'Trunk endurance, hip stability, mobility and general aerobic capacity for sustained driving posture', strength: ['glute-bridge','bird-dog','dead-bug','hip-hinge','bodyweight-squat','open-book-rotation'], conditioning: 'Steady low-impact cardio such as walking or cycling. No neck loading or high-force grip work.' },
  'Racket sports': { focus: 'Court footwork, lateral movement, rotational control, single-leg strength and repeat-effort endurance', strength: ['lateral-shuffle','reverse-lunge','single-leg-balance','open-book-rotation','glute-bridge','calf-raise'], conditioning: 'Controlled court-footwork intervals alternating with easy walking. Keep direction changes planned and technically clean.' },
  'Striking sports': { focus: 'Footwork rhythm, coordination, trunk endurance, hip mobility and aerobic conditioning', strength: ['bodyweight-squat','reverse-lunge','dead-bug','open-book-rotation','glute-bridge','lateral-shuffle'], conditioning: 'Shadowboxing and footwork intervals at a controlled pace, alternating short work periods with easy recovery. No sparring prescription.' },
  'Grappling sports': { focus: 'Full-body strength, hip mobility, trunk bracing, grip-friendly conditioning and controlled work capacity', strength: ['bodyweight-squat','hip-hinge','glute-bridge','bird-dog','reverse-lunge','dead-bug'], conditioning: 'Low-impact intervals on a bike or brisk walking. Technical grappling practice should be planned separately with a qualified coach.' },
  'Team sports': { focus: 'Acceleration preparation, single-leg strength, lateral movement and repeat-effort fitness', strength: ['bodyweight-squat','reverse-lunge','hip-hinge','calf-raise','single-leg-balance','lateral-shuffle'], conditioning: 'Controlled run/walk or court movement intervals with full recovery.' },
  'Endurance sports': { focus: 'Aerobic base, lower-body strength, trunk stability and gradual workload progression', strength: ['bodyweight-squat','hip-hinge','glute-bridge','calf-raise','bird-dog','dead-bug'], conditioning: 'Build conversational-pace aerobic work gradually. Increase duration before intensity.' },
  Motorsport: { focus: 'Trunk endurance, hip stability, mobility and general aerobic capacity for sustained driving posture', strength: ['glute-bridge','bird-dog','dead-bug','hip-hinge','bodyweight-squat','open-book-rotation'], conditioning: 'Steady low-impact cardio such as walking or cycling. Avoid neck loading and high-force grip work.' }
};

const athleteStyles: Record<AthleteStyle, { name: string; description: string; focus: string; exercises: string[]; conditioning: string; warmup: string[] }> = {
  balanced: {
    name: 'MACROS balanced athletic circuit',
    description: 'A balanced full-body circuit combining strength, movement quality and aerobic fitness.',
    focus: 'Full-body strength, core control and repeatable conditioning',
    exercises: ['bodyweight-squat','hip-hinge','incline-push-up','reverse-lunge','dead-bug','glute-bridge'],
    conditioning: 'Brisk walking, cycling or easy shadowboxing at a sustainable pace.',
    warmup: ['3 min easy walk or march', '10 controlled bodyweight squats to a comfortable depth', '8 hip hinges and 8 alternating reverse steps', '30 sec easy marching with relaxed arm swings']
  },
  'brock-lesnar': {
    name: 'Power and strength circuit',
    description: 'A high-output strength and work-capacity theme: controlled full-body resistance, trunk bracing and short conditioning.',
    focus: 'Full-body strength, hip drive, trunk stability and work capacity',
    exercises: ['bodyweight-squat','hip-hinge','incline-push-up','reverse-lunge','glute-bridge','bird-dog'],
    conditioning: 'Low-impact bike or brisk incline walking. Keep the effort strong but controlled; no maximal lifting or unsupervised combat drills.',
    warmup: ['3 min easy bike or brisk walk', '8 slow squats and 8 hip hinges', '6 incline push-ups against a stable surface', '6 alternating reverse lunges with support if needed']
  },
  'ale-galan': {
    name: 'Racket agility and rotation circuit',
    description: 'A court movement theme focused on lateral coverage, controlled lunges, rotational mobility, balance and repeat-effort conditioning.',
    focus: 'Lateral agility, single-leg control, trunk rotation and court endurance',
    exercises: ['lateral-shuffle','reverse-lunge','single-leg-balance','open-book-rotation','glute-bridge','dead-bug'],
    conditioning: 'Court-style movement: 20 sec controlled lateral steps, 40 sec easy walk; repeat. Keep the floor clear and avoid sharp unplanned cuts.',
    warmup: ['3 min easy walk', '8 gentle side steps each way', '6 reverse lunges per side within a comfortable range', '6 open-book rotations per side', '20 sec easy athletic-stance movement']
  },
  'rafael-nadal': {
    name: 'Racket endurance and footwork circuit',
    description: 'An endurance theme: repeated controlled footwork, lower-body resilience, balance, trunk rotation and aerobic recovery.',
    focus: 'Tennis footwork, repeat-effort endurance, balance and rotational control',
    exercises: ['lateral-shuffle','reverse-lunge','calf-raise','single-leg-balance','open-book-rotation','glute-bridge'],
    conditioning: 'Alternate 30 sec controlled court footwork and 60 sec easy walking. Keep movement quality consistent rather than chasing exhaustion.',
    warmup: ['3 min brisk walk', '10 ankle rocks and 10 calf raises', '8 gentle lateral steps each way', '6 alternating reverse lunges', '6 open-book rotations per side']
  },
  'floyd-mayweather': {
    name: 'Striking footwork and conditioning circuit',
    description: 'A striking-sport conditioning theme built around footwork rhythm, coordination, trunk control and repeatable aerobic intervals.',
    focus: 'Footwork rhythm, coordination, trunk endurance and boxing-style conditioning',
    exercises: ['marching-warmup','lateral-shuffle','incline-push-up','bodyweight-squat','dead-bug','open-book-rotation'],
    conditioning: 'Shadowboxing intervals: 30 sec relaxed technique and footwork, 30–45 sec easy walk. Keep punches light and never lock the elbows.',
    warmup: ['2 min easy march', '30 sec relaxed stance and guard practice', '30 sec small forward/back steps', '30 sec gentle side steps', '8 bodyweight squats and 6 open-book rotations per side']
  },
  'usain-bolt': {
    name: 'Speed and acceleration circuit',
    description: 'A speed development theme: lower-body strength, calf and hip capacity, balance, posture and progressive acceleration preparation.',
    focus: 'Sprint-support strength, acceleration posture, calf capacity and hip stability',
    exercises: ['bodyweight-squat','hip-hinge','reverse-lunge','calf-raise','glute-bridge','single-leg-balance'],
    conditioning: 'Brisk walking or easy cycling. Only add relaxed running strides if you already run pain-free and have a suitable surface; no all-out sprints.',
    warmup: ['3 min easy walk', '10 ankle rocks and 10 calf raises', '8 controlled hip hinges', '6 alternating reverse lunges', '2 × 15 sec tall marching with 45 sec easy walking']
  }
};

function prescription(level: ProgramLevel, goal: ProgramGoal, equipment: ProgramInput['equipment'], index: number, style: AthleteStyle): ProgramExercise {
  const sets = goal === 'mobility' ? 2 : level === 'beginner' ? 2 : level === 'intermediate' ? 3 : 4;
  const reps = goal === 'strength'
    ? (level === 'beginner' ? '8–10 controlled reps' : '6–10 controlled reps')
    : goal === 'endurance' || goal === 'fat-loss' ? '12–15 controlled reps'
    : goal === 'mobility' ? '6–8 slow, comfortable reps'
    : style === 'floyd-mayweather' ? '30 sec smooth continuous movement'
    : style === 'ale-galan' || style === 'rafael-nadal' ? '8–10 reps per side'
    : '10–12 controlled reps';
  const restSeconds = style === 'brock-lesnar' ? 60 : style === 'usain-bolt' ? 60 : 30;
  const equipmentTip = equipment === 'bodyweight'
    ? 'Bodyweight only; prioritise a controlled range and stable technique.'
    : equipment === 'basic'
      ? 'Optional light dumbbell or band only if you know the movement; bodyweight is always acceptable.'
      : 'Use a light-to-moderate load only if you are familiar with the exercise. Leave 2–3 good reps in reserve.';
  return {
    id: '',
    sets,
    reps,
    restSeconds: goal === 'mobility' ? 45 : restSeconds,
    coaching: (index === 0 ? 'Start smoothly and establish your rhythm. ' : 'Keep every repetition controlled; stop if technique deteriorates. ') + equipmentTip
  };
}

export function generateTrainingProgram(input: ProgramInput): GeneratedProgram {
  const sport = sportProfiles[input.sport] || sportProfiles['General fitness'];
  const athleteStyle = input.athleteStyle || 'balanced';
  const style = athleteStyles[athleteStyle] || athleteStyles.balanced;
  const days = Math.max(1, Math.min(6, input.days));
  const minutes = Math.max(30, Math.min(90, input.minutes));
  const exercisePool = athleteStyle === 'balanced' ? sport.strength : style.exercises;
  const count = Math.min(days, exercisePool.length);
  const warmupMinutes = minutes <= 40 ? 6 : 8;
  const cooldownMinutes = minutes <= 40 ? 4 : 5;
  const workMinutes = minutes - warmupMinutes - cooldownMinutes;
  const circuitRounds = input.level === 'beginner' ? 2 : input.level === 'intermediate' ? 3 : 4;
  const stationRestSeconds = athleteStyle === 'brock-lesnar' ? 60 : athleteStyle === 'usain-bolt' ? 60 : 30;
  const roundRestSeconds = athleteStyle === 'brock-lesnar' ? 120 : athleteStyle === 'usain-bolt' ? 120 : 90;
  const stationsPerSession = 4;
  const sessions: ProgramSession[] = Array.from({ length: count }, (_, index) => {
    const start = (index * 2) % exercisePool.length;
    const picks = Array.from({ length: stationsPerSession }, (_, n) => exercisePool[(start + n) % exercisePool.length]);
    const strength = picks.map((id, n) => ({ ...prescription(input.level, input.goal, input.equipment, n, athleteStyle), id }));
    const focus = athleteStyle === 'balanced'
      ? (input.sport === 'General fitness' ? ['Full-body circuit','Strength and core circuit','Movement and aerobic circuit'][index % 3] : sport.focus)
      : style.focus;
    const conditioningMinutes = Math.max(5, Math.round(workMinutes * 0.22));
    const conditioning = athleteStyle === 'balanced'
      ? `${conditioningMinutes} min: ${sport.conditioning}`
      : `${conditioningMinutes} min: ${style.conditioning}`;
    return {
      day: index + 1,
      title: `Circuit ${index + 1}`,
      focus,
      duration: minutes,
      strengthMinutes: Math.max(10, workMinutes - conditioningMinutes),
      circuitRounds,
      stationRestSeconds,
      roundRestSeconds,
      warmup: style.warmup,
      strength,
      conditioning,
      cooldown: [`${cooldownMinutes} min easy walk or cycle`, 'Gentle calf, hip and upper-back mobility within a comfortable range', 'Slow breathing until your heart rate settles'],
      recovery: index === 0
        ? 'Leave at least one easier day before repeating this circuit. Keep 24–48 hours between demanding sessions.'
        : 'Aim for a recovery day between demanding circuits. If sport practice is hard, reduce circuit rounds or skip conditioning.'
    };
  });
  const title = athleteStyle === 'balanced' ? (input.sport === 'General fitness' ? 'Your personalised circuit programme' : `Your ${input.sport} circuit programme`) : style.name;
  const goalGuidance: Record<ProgramGoal,string> = {
    'general-fitness':'Build a balanced base with repeatable circuits, movement quality and comfortable cardio.',
    'sport-performance':'Coordinate circuits around sport practice. Sport sessions and matches count as training load.',
    strength:'Prioritise smooth strength repetitions. Do not race through stations; use the full rest periods.',
    endurance:'Build aerobic capacity gradually. Keep conditioning mostly conversational and increase duration before intensity.',
    'fat-loss':'Combine consistent circuits with sustainable cardio; avoid extreme volume or crash training.',
    mobility:'Use comfortable ranges, slower repetitions and gentle mobility. Do not force end-range positions.'
  };
  const researchTopic = `${input.sport} ${input.goal.replace(/-/g, ' ')} strength and conditioning training programme`;
  const researchLinks = [
    { label: 'Sports science research', description: 'Peer-reviewed studies and evidence reviews.', url: `https://www.google.com/search?q=${encodeURIComponent(`${researchTopic} site:pubmed.ncbi.nlm.nih.gov OR site:journals.lww.com`)}` },
    { label: 'Strength & conditioning guidance', description: 'Professional coaching resources and position stands.', url: `https://www.google.com/search?q=${encodeURIComponent(`${researchTopic} site:nsca.com OR site:uksca.org.uk`)}` },
    { label: 'Sport-specific programme examples', description: 'Compare training structures, drills and weekly layouts.', url: `https://www.google.com/search?q=${encodeURIComponent(`${researchTopic} weekly plan drills periodisation`)}` },
    { label: 'Injury prevention & workload', description: 'Research on load management, recovery and injury risk.', url: `https://www.google.com/search?q=${encodeURIComponent(`${input.sport} training load recovery injury prevention consensus statement`)}` }
  ];
  return {
    version: 1,
    input: { ...input, athleteStyle, days, minutes },
    title,
    summary: `${days} circuit day(s) per week · ${minutes} minutes per session · ${input.level} level · ${circuitRounds} rounds`,
    sportFocus: athleteStyle === 'balanced' ? sport.focus : style.focus,
    styleName: style.name,
    styleDescription: style.description,
    weeklySessions: sessions,
    recoveryDays: 'Use remaining days for rest, gentle walking or relaxed mobility. Do not schedule hard circuits on consecutive days. Reduce volume during a demanding competition week.',
    equipmentGuidance: input.equipment === 'bodyweight' ? 'No gym required. A clear floor area, stable chair or wall, and exercise mat are enough.' : input.equipment === 'basic' ? 'Optional light dumbbells or resistance bands can add load to familiar movements. Keep the same circuit if equipment is unavailable.' : 'A gym is available, but these circuits start with controlled foundational movements. Choose loads that leave 2–3 good reps in reserve.',
    goalGuidance: goalGuidance[input.goal],
    researchLinks,
    progression: [
      'Week 1 — Learn the circuit: complete the prescribed rounds at an easy-to-moderate effort. Rest longer whenever needed.',
      'Week 2 — Improve quality: keep the same rounds and add 1–2 reps per station only if every repetition stays controlled.',
      'Week 3 — Build capacity: add one round only if you are recovering well; otherwise keep the rounds and slightly reduce unnecessary pauses.',
      'Week 4 — Deload and review: reduce rounds by about 25–30%, then review energy, soreness, sport performance and consistency before progressing.'
    ],
    generatedAt: new Date().toISOString(),
    status: 'active'
  };
}

export function findProgramExercise(id: string): ExerciseDefinition | undefined {
  return exerciseLibrary.find(item => item.id === id);
}
