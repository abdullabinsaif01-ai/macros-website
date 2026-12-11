/**
 * MACROS exercise prescription rules.
 * Local deterministic rules only; no model/API dependency.
 */
export type ExerciseRole = 'power' | 'compound' | 'accessory' | 'isometric' | 'mobility' | 'conditioning';
export type ProgrammingLevel = 'beginner' | 'intermediate' | 'advanced' | 'elite';

export interface ExercisePrescription {
  role: ExerciseRole;
  sets: number;
  reps: string;
  rest: string;
  effort: string;
  execution: string;
  progression: string;
}

export function classifyExercise(name: string): ExerciseRole {
  const n = name.toLowerCase();
  if (/zone 2|interval|swimming technique|jump rope|rowing machine/.test(n)) return 'conditioning';
  if (/rotational throw|skater jump|lateral bound|kettlebell swing|box jump|pogo hop|chest pass/.test(n)) return 'power';
  if (/mobility|rotation|cat-cow|ankle rocks|chin tuck|wall angel|wall slide|articular rotation/.test(n)) return 'mobility';
  if (/plank|hang|carry|isometric|balance|hold progression|hold$/.test(n)) return 'isometric';
  if (/squat|deadlift|lunge|step-up|press|pull-up|pulldown|row|hip thrust|push-up|walking lunge/.test(n)) return 'compound';
  return 'accessory';
}

export function prescribeExercise(name: string, level: ProgrammingLevel): ExercisePrescription {
  const role = classifyExercise(name);
  const beginner = level === 'beginner';
  const advanced = level === 'advanced' || level === 'elite';

  if (role === 'power') return {
    role, sets: beginner ? 2 : 3, reps: '3-5 quality reps',
    rest: '120-180 sec', effort: 'Fast, controlled reps; stop before speed or landing quality drops',
    execution: 'Reset between repetitions; never chase fatigue or failure.',
    progression: 'Increase distance, speed or load only after every repetition stays crisp.'
  };
  if (role === 'conditioning') return {
    role, sets: 2, reps: '10-20 min controlled work, or 4-6 short intervals',
    rest: 'As needed to keep the talk-test or technique target',
    effort: 'Easy-to-moderate; intervals remain repeatable',
    execution: 'Build duration before intensity and keep technique consistent.',
    progression: 'Add a small amount of time before making intervals harder.'
  };
  if (role === 'mobility') return {
    role, sets: 2, reps: '6-10 slow reps per side or 20-30 sec',
    rest: '30-45 sec', effort: 'Comfortable range; no forced end-range stretching',
    execution: 'Move smoothly with relaxed breathing.',
    progression: 'Improve control and comfortable range, not intensity.'
  };
  if (role === 'isometric') return {
    role, sets: beginner ? 2 : 3, reps: /carry/.test(name.toLowerCase()) ? '20-40 m' : '15-30 sec',
    rest: '45-90 sec', effort: 'Stop while posture and breathing remain controlled',
    execution: 'Maintain a steady position; do not hold your breath.',
    progression: 'Add 5 seconds or a small distance before adding load.'
  };
  if (role === 'compound') return {
    role, sets: beginner ? 2 : advanced ? 4 : 3,
    reps: beginner ? '8-10' : advanced ? '5-8' : '6-10',
    rest: '90-180 sec',
    effort: beginner ? '3-4 reps in reserve' : advanced ? '1-3 reps in reserve; no forced reps' : '2-3 reps in reserve',
    execution: 'Use a controlled range and consistent technique on every rep.',
    progression: 'When all sets reach the top of the rep range cleanly, add the smallest load increment.'
  };
  return {
    role, sets: beginner ? 2 : 3, reps: '10-15',
    rest: '60-90 sec', effort: '2-4 reps in reserve',
    execution: 'Use a smooth tempo and stop before technique changes.',
    progression: 'Add reps first; increase resistance only when the full range stays controlled.'
  };
}

export type MovementPattern = 'squat' | 'hinge' | 'single_leg' | 'push' | 'pull' | 'rotation' | 'grip_carry' | 'trunk' | 'power' | 'conditioning' | 'mobility' | 'prehab' | 'other';

export function movementPattern(name: string): MovementPattern {
  const n = name.toLowerCase();
  if (/rotational throw|skater jump|lateral bound|kettlebell swing/.test(n)) return 'power';
  if (/zone 2|interval|swimming technique|jump rope/.test(n)) return 'conditioning';
  if (/split squat|lunge|step-up|single-leg/.test(n)) return 'single_leg';
  if (/squat|leg press|sit-to-stand/.test(n)) return 'squat';
  if (/deadlift|hip thrust|glute bridge|hip hinge|kickback/.test(n)) return 'hinge';
  if (/pull-up|pulldown|row|face pull/.test(n)) return 'pull';
  if (/push-up|bench press|chest press/.test(n)) return 'push';
  if (/pallof|thoracic rotation|rotation/.test(n)) return 'rotation';
  if (/farmer carry|carry|hang|wrist curl/.test(n)) return 'grip_carry';
  if (/neck|copenhagen|nordic|calf raise|external rotation/.test(n)) return 'prehab';
  if (/plank|dead bug|bird dog/.test(n)) return 'trunk';
  if (/mobility|cat-cow|ankle rocks|chin tuck|wall angel|90\/90/.test(n)) return 'mobility';
  return 'other';
}

export function selectDiverseExercises<T>(items: T[], getName: (item: T) => string, count: number): T[] {
  const limit = Math.max(0, Math.min(items.length, Math.floor(count)));
  if (!limit) return [];
  const unique: T[] = [];
  const repeated: T[] = [];
  const seen = new Set<MovementPattern>();
  for (const item of items) {
    const pattern = movementPattern(getName(item));
    if (seen.has(pattern)) repeated.push(item);
    else { seen.add(pattern); unique.push(item); }
  }
  return [...unique, ...repeated].slice(0, limit);
}
