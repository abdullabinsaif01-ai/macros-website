/**
 * MACROS Coach — deterministic programming rules.
 * No remote model, paid API, or network dependency.
 * Every recommendation is traceable to the profile inputs and local exercise data.
 */
export type CoachSport = 'striking' | 'grappling' | 'motorsport' | 'racket' | 'team' | 'endurance' | 'climbing' | 'other' | 'general';
export type CoachLevel = 'beginner' | 'intermediate' | 'advanced' | 'elite';
export type SessionKind = 'strength' | 'power' | 'prehab' | 'recovery' | 'conditioning';

export interface SessionBlueprint {
  day: number;
  kind: SessionKind;
  title: string;
  emphasis: string;
  durationMinutes: number;
  rationale: string;
}

const SPORT_BLUEPRINTS: Record<CoachSport, { strength: string; secondary: string; conditioning: string; prehab: string }> = {
  striking: { strength: 'Lower-body strength + rotational force', secondary: 'Upper-body strength + trunk stiffness', conditioning: 'Aerobic base + controlled round intervals', prehab: 'Shoulder, neck, wrist and hip capacity' },
  grappling: { strength: 'Posterior-chain strength + pulling', secondary: 'Single-leg strength + trunk control', conditioning: 'Aerobic base + repeat-effort conditioning', prehab: 'Neck, grip, shoulder and adductor capacity' },
  motorsport: { strength: 'Trunk endurance + posterior chain', secondary: 'Neck, grip and shoulder durability', conditioning: 'Aerobic base + heat-aware recovery', prehab: 'Neck isometrics, wrist and thoracic mobility' },
  racket: { strength: 'Single-leg strength + lateral control', secondary: 'Rotational power + upper-body balance', conditioning: 'Court footwork + aerobic intervals', prehab: 'Calf, groin, shoulder and deceleration capacity' },
  team: { strength: 'Lower-body force + hamstring strength', secondary: 'Unilateral strength + trunk control', conditioning: 'Acceleration quality + aerobic base', prehab: 'Hamstring, adductor, calf and landing control' },
  endurance: { strength: 'Posterior-chain + single-leg strength', secondary: 'Trunk, calf and movement economy', conditioning: 'Easy aerobic development', prehab: 'Calf, hip and shoulder capacity' },
  climbing: { strength: 'Pulling strength + trunk tension', secondary: 'Single-leg strength + shoulder control', conditioning: 'Easy aerobic recovery', prehab: 'Finger, wrist and shoulder load management' },
  other: { strength: 'Full-body strength + movement quality', secondary: 'Balance, trunk and mobility', conditioning: 'Easy aerobic conditioning', prehab: 'Joint capacity and movement control' },
  general: { strength: 'Full-body strength fundamentals', secondary: 'Movement quality + trunk stability', conditioning: 'Comfortable aerobic base', prehab: 'Mobility and joint capacity' }
};

const WEEKLY_TEMPLATES: Record<number, string[]> = {
  1: ['Full-body fundamentals'],
  2: ['Strength A — lower + push + trunk', 'Strength B — hinge + pull + balance'],
  3: ['Strength A — primary force', 'Strength B — unilateral + upper body', 'Strength C — posterior chain + trunk'],
  4: ['Strength A — primary force', 'Strength B — unilateral + upper body', 'Strength C — posterior chain + trunk', 'Strength D — low-volume power + prehab'],
  5: ['Strength A — primary force', 'Strength B — upper body + trunk', 'Strength C — unilateral + posterior chain', 'Strength D — power + prehab', 'Strength E — low-fatigue accessories'],
  6: ['Strength A — primary force', 'Strength B — upper body + trunk', 'Strength C — unilateral + posterior chain', 'Strength D — power + prehab', 'Strength E — low-fatigue accessories', 'Strength F — recovery strength + mobility'],
  7: ['Strength A — primary force', 'Strength B — upper body + trunk', 'Strength C — unilateral + posterior chain', 'Strength D — power + prehab', 'Strength E — low-fatigue accessories', 'Strength F — recovery strength + mobility', 'Recovery / sport practice only']
};

export function buildWeeklyBlueprint(sport: CoachSport, daysInput: number, minutesInput: number, level: CoachLevel, sportSessions = 2): SessionBlueprint[] {
  const days = Math.max(1, Math.min(7, Math.floor(daysInput || 1)));
  const minutes = Math.max(20, Math.min(120, Math.floor(minutesInput || 45)));
  const profile = SPORT_BLUEPRINTS[sport] || SPORT_BLUEPRINTS.general;
  const template = WEEKLY_TEMPLATES[days] || WEEKLY_TEMPLATES[3];
  const levelCap = level === 'beginner' ? 3 : level === 'intermediate' ? 4 : 5;
  const maxStrength = sport === 'general' ? Math.min(levelCap, days) : Math.min(days, levelCap, Math.max(1, Math.floor(sportSessions)));
  const sportDays = sport === 'general' ? 0 : maxStrength;
  return Array.from({ length: days }, (_, index) => {
    const day = index + 1;
    if (sportDays > 0 && index >= maxStrength) {
      return { day, kind: 'recovery' as const, title: 'Sport practice / active recovery', emphasis: profile.conditioning, durationMinutes: Math.min(30, minutes), rationale: 'Preserves room for technical practice and recovery instead of stacking hard gym sessions.' };
    }
    const focusIndex = index % 4;
    const emphasis = [profile.strength, profile.secondary, profile.prehab, profile.conditioning][focusIndex];
    const kind: SessionKind = focusIndex === 2 ? 'prehab' : focusIndex === 3 ? 'conditioning' : 'strength';
    return {
      day, kind, title: template[index] || 'Full-body strength + movement quality',
      emphasis, durationMinutes: minutes,
      rationale: index === 0 ? 'The first session establishes the main strength stimulus while the athlete is fresh.' : 'Session emphasis rotates to distribute stress and avoid repeating the same loading pattern on consecutive days.'
    };
  });
}

export interface ProgressionWeek {
  week: number;
  phase: 'learn' | 'build' | 'intensify' | 'deload';
  instruction: string;
  volumeMultiplier: number;
  effort: string;
}
export function buildFourWeekProgression(level: CoachLevel, recovery: 'good' | 'average' | 'poor' = 'average'): ProgressionWeek[] {
  const beginner = level === 'beginner';
  const weeks: ProgressionWeek[] = [
    { week: 1, phase: 'learn', instruction: 'Establish repeatable technique. Keep every set controlled and stop well before form changes.', volumeMultiplier: beginner ? 0.7 : 0.8, effort: '3–4 reps in reserve' },
    { week: 2, phase: 'build', instruction: 'Add 1–2 reps per set where technique and recovery remain good. Do not increase every exercise at once.', volumeMultiplier: 0.9, effort: '2–3 reps in reserve' },
    { week: 3, phase: 'intensify', instruction: 'If all target reps were completed cleanly, add the smallest available load or one set to selected main movements.', volumeMultiplier: 1, effort: '2 reps in reserve; no forced reps' },
    { week: 4, phase: 'deload', instruction: 'Reduce hard sets and conditioning volume, keep easy movement, and review soreness, sleep and performance before the next block.', volumeMultiplier: 0.6, effort: '4+ reps in reserve' }
  ];
  if (recovery === 'poor') return weeks.map((w, i) => i < 3 ? { ...w, instruction: 'Recovery is currently poor: repeat or reduce the previous workload. Do not progress until sleep, energy and soreness improve.', volumeMultiplier: Math.min(w.volumeMultiplier, 0.7), effort: '3–5 reps in reserve' } : w);
  if (recovery === 'good' && !beginner) weeks[2] = { ...weeks[2], instruction: 'With good sleep, energy and no persistent soreness, add a small load or 1–2 reps to selected main movements. Change one variable only.' };
  return weeks;
}

export function selectExerciseRotation<T>(items: T[], dayIndex: number, count: number): T[] {
  if (!items.length || count <= 0) return [];
  const safeCount = Math.min(items.length, Math.floor(count));
  const offset = (Math.max(0, dayIndex) * safeCount) % items.length;
  return Array.from({ length: safeCount }, (_, i) => items[(offset + i) % items.length]);
}
