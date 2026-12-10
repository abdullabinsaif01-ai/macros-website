import { exerciseLibrary, type ExerciseDefinition } from './exercises';

export type ProgramLevel = 'beginner' | 'intermediate' | 'advanced';
export type ProgramGoal = 'general-fitness' | 'sport-performance' | 'strength' | 'endurance' | 'fat-loss' | 'mobility';
export type ProgramSport = 'General fitness' | 'Football' | 'Futsal' | 'Basketball' | 'Volleyball' | 'Tennis' | 'Padel' | 'Badminton' | 'Swimming' | 'Running' | 'Cycling' | 'Boxing' | 'Karting';

export interface ProgramInput {
  sport: ProgramSport;
  goal: ProgramGoal;
  level: ProgramLevel;
  days: number;
  minutes: number;
  equipment: 'bodyweight' | 'basic' | 'gym';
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
  weeklySessions: ProgramSession[];
  recoveryDays: string;
  equipmentGuidance: string;
  goalGuidance: string;
  progression: string[];
  generatedAt: string;
  status: 'active';
}

const sportProfiles: Record<ProgramSport, { focus: string; strength: string[]; conditioning: string }> = {
  'General fitness': { focus: 'Full-body strength, movement quality and balanced aerobic fitness', strength: ['bodyweight-squat','hip-hinge','incline-push-up','glute-bridge','bird-dog','calf-raise'], conditioning: 'Choose brisk walking, cycling or swimming at a pace where you can still speak in short sentences.' },
  Football: { focus: 'Single-leg strength, acceleration mechanics, lateral movement and aerobic repeatability', strength: ['bodyweight-squat','reverse-lunge','hip-hinge','calf-raise','single-leg-balance','lateral-shuffle'], conditioning: 'Use controlled run/walk intervals or easy aerobic running. Keep fast efforts short and technically clean; avoid maximal sprinting in this starter plan.' },
  Futsal: { focus: 'Change-of-direction control, single-leg strength, lower-leg capacity and repeat-effort fitness', strength: ['bodyweight-squat','reverse-lunge','calf-raise','single-leg-balance','lateral-shuffle','glute-bridge'], conditioning: 'Use short, controlled shuttle or brisk-walk intervals with full recovery between efforts.' },
  Basketball: { focus: 'Lower-body strength, balance, lateral movement and repeat-effort conditioning', strength: ['bodyweight-squat','reverse-lunge','hip-hinge','calf-raise','single-leg-balance','lateral-shuffle'], conditioning: 'Use low-impact bike, brisk walking or controlled court movement intervals. Jump training is not included in this starter library.' },
  Volleyball: { focus: 'Leg strength, trunk control, balance and shoulder-friendly general conditioning', strength: ['bodyweight-squat','hip-hinge','reverse-lunge','bird-dog','calf-raise','single-leg-balance'], conditioning: 'Use easy cycling, brisk walking or controlled court movement intervals. High-impact jump progressions are not included.' },
  Tennis: { focus: 'Lateral movement, rotational control, single-leg strength and aerobic recovery', strength: ['reverse-lunge','lateral-shuffle','single-leg-balance','open-book-rotation','hip-hinge','calf-raise'], conditioning: 'Alternate easy aerobic work with short controlled side-to-side movement bouts; recover fully between bouts.' },
  Padel: { focus: 'Lateral movement, rotational mobility, balance and lower-body strength', strength: ['reverse-lunge','lateral-shuffle','single-leg-balance','open-book-rotation','glute-bridge','calf-raise'], conditioning: 'Use easy aerobic work and brief controlled court movement intervals with adequate recovery.' },
  Badminton: { focus: 'Balance, controlled lunging, lateral movement and aerobic repeatability', strength: ['reverse-lunge','single-leg-balance','lateral-shuffle','calf-raise','open-book-rotation','glute-bridge'], conditioning: 'Use short low-to-moderate intensity footwork intervals, keeping landings quiet and movement controlled.' },
  Swimming: { focus: 'General strength, trunk control, hip mobility and aerobic swim capacity', strength: ['hip-hinge','glute-bridge','bird-dog','dead-bug','bodyweight-squat','open-book-rotation'], conditioning: 'Use relaxed technique-focused swimming intervals with generous rest. Keep the effort easy enough to maintain good stroke form.' },
  Running: { focus: 'Lower-body strength, calf capacity, trunk control and gradual aerobic development', strength: ['bodyweight-squat','hip-hinge','glute-bridge','calf-raise','reverse-lunge','dead-bug'], conditioning: 'Use easy conversational-pace running or run/walk intervals. Increase total time gradually rather than chasing speed.' },
  Cycling: { focus: 'Hip and trunk strength, single-leg control and aerobic cycling endurance', strength: ['hip-hinge','glute-bridge','bodyweight-squat','bird-dog','calf-raise','dead-bug'], conditioning: 'Use steady cycling at a conversational pace. Add controlled moderate intervals only after easy volume feels comfortable.' },
  Boxing: { focus: 'Whole-body strength, trunk control, hip mobility and aerobic base', strength: ['bodyweight-squat','hip-hinge','reverse-lunge','dead-bug','open-book-rotation','glute-bridge'], conditioning: 'Use shadowboxing at a controlled pace, brisk walking or cycling. This plan does not prescribe sparring or maximal bag rounds.' },
  Karting: { focus: 'Trunk endurance, hip stability, mobility and general aerobic capacity for sustained driving posture', strength: ['glute-bridge','bird-dog','dead-bug','hip-hinge','bodyweight-squat','open-book-rotation'], conditioning: 'Use steady low-impact cardio such as walking or cycling. Keep the session comfortable; this plan does not prescribe neck loading or high-force grip work.' }
};

function prescription(level: ProgramLevel, goal: ProgramGoal, equipment: ProgramInput['equipment'], index: number): ProgramExercise {
  const sets = goal === 'mobility' ? 2 : level === 'beginner' ? 2 : 3;
  const reps = goal === 'strength'
    ? (level === 'beginner' ? '8–10 controlled reps' : '6–10 controlled reps')
    : goal === 'endurance' || goal === 'fat-loss'
      ? '12–15 controlled reps'
      : goal === 'mobility' ? '6–8 slow, comfortable reps' : '8–12 controlled reps';
  const equipmentTip = equipment === 'bodyweight' ? 'Use bodyweight and master control.' : 'If you are familiar with the equipment, use a light resistance that keeps every rep controlled; otherwise stay with bodyweight.';
  return { id: '', sets, reps, restSeconds: goal === 'mobility' ? 45 : level === 'beginner' ? 75 : 60, coaching: (index === 0 ? 'Prioritise smooth technique; finish each set with 2–3 comfortable reps in reserve. ' : 'Stop the set if form changes or discomfort develops. ') + equipmentTip };
}

export function generateTrainingProgram(input: ProgramInput): GeneratedProgram {
  const sport = sportProfiles[input.sport] || sportProfiles['General fitness'];
  const days = Math.max(1, Math.min(6, input.days));
  const minutes = Math.max(30, Math.min(90, input.minutes));
  const count = Math.min(days, sport.strength.length);
  const warmupMinutes = minutes <= 40 ? 5 : 8;
  const cooldownMinutes = minutes <= 40 ? 3 : 5;
  const workMinutes = minutes - warmupMinutes - cooldownMinutes;
  const cardioMinutes = Math.max(5, Math.round(workMinutes * 0.25));
  const strengthMinutes = workMinutes - cardioMinutes;
  const sessions: ProgramSession[] = Array.from({ length: count }, (_, index) => {
    const picks = sport.strength.slice(index, index + 3).concat(sport.strength.slice(0, Math.max(0, 3 - sport.strength.slice(index, index + 3).length)));
    const strength = picks.map((id, n) => ({ ...prescription(input.level, input.goal, input.equipment, n), id }));
    const focus = input.sport === 'General fitness'
      ? ['Full-body strength','Strength and core','Movement and aerobic fitness'][index % 3]
      : index % 2 === 0 ? sport.focus.split(',')[0] + ' and strength' : 'Sport-support strength and conditioning';
    return {
      day: index + 1,
      title: `Session ${index + 1}`,
      focus,
      duration: minutes,
      strengthMinutes,
      warmup: [`${warmupMinutes} min easy movement (marching or brisk walking)`, 'Gentle dynamic mobility for the joints you will use', 'One easy practice set of the first movement'],
      strength,
      conditioning: `${cardioMinutes} min: ${sport.conditioning}`,
      cooldown: [`${cooldownMinutes} min easy pace`, 'Gentle comfortable mobility; do not force stretches'],
      recovery: index === 0 ? 'Leave at least one easier day before repeating hard work.' : 'Keep at least one recovery day between demanding sessions when possible.'
    };
  });
  const title = input.sport === 'General fitness' ? 'Your personalised fitness plan' : `Your ${input.sport} training plan`;
  const goalGuidance: Record<ProgramGoal,string> = {
    'general-fitness':'Build a balanced base with strength, movement quality and comfortable cardio.',
    'sport-performance':'Keep the sport-specific focus primary and coordinate these sessions around practices and matches.',
    strength:'Prioritise controlled strength work. Keep conditioning comfortable so it does not compromise recovery.',
    endurance:'Build aerobic capacity gradually. Keep most cardio at a conversational pace and increase duration before intensity.',
    'fat-loss':'Combine repeatable strength sessions with sustainable low-to-moderate cardio; avoid extreme volume or crash training.',
    mobility:'Use comfortable ranges, slower repetitions and gentle mobility. Do not force end-range positions.'
  };
  return {
    version: 1,
    input: { ...input, days, minutes },
    title,
    summary: `${days} training day(s) per week · ${minutes} minutes per session · ${input.level} level`,
    sportFocus: sport.focus,
    weeklySessions: sessions,
    recoveryDays: 'Use the remaining days for rest, gentle walking or relaxed mobility. Avoid stacking hard sessions on consecutive days.',
    equipmentGuidance: input.equipment === 'bodyweight' ? 'This plan uses bodyweight movements and requires no gym equipment.' : input.equipment === 'basic' ? 'Basic dumbbells or resistance bands can be used for gradual resistance only when you know the movement and can keep good form.' : 'A gym is available, but the plan starts with simple movements. Add light resistance gradually and only when technique is consistent.',
    goalGuidance: goalGuidance[input.goal],
    progression: [
      'Week 1: Learn the movements and finish every set feeling you could do a little more.',
      'Week 2: Add 1–2 reps per set only if technique and recovery are good.',
      'Week 3: Add a set to one or two main movements, or slightly increase easy cardio time.',
      'Week 4: Reduce total work by around 20–30% and review energy, soreness and progress before repeating.'
    ],
    generatedAt: new Date().toISOString(),
    status: 'active'
  };
}

export function findProgramExercise(id: string): ExerciseDefinition | undefined {
  return exerciseLibrary.find(item => item.id === id);
}
