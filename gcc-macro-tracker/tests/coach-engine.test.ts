import { describe, expect, it } from 'vitest';
import { generateCoachResponse, getCoachExerciseCatalog, getCoachExerciseCatalogSummary } from '../src/lib/coach-engine';

const baseProfile = {
  category: 'sport' as const,
  focus: 'Boxing',
  level: 'beginner' as const,
  days: 3,
  minutes: 45,
  equipment: 'Full gym',
  injuries: '',
  age: '25',
  weight: '80',
  height: '180',
  sex: 'Male',
  mealGoal: 'Performance',
  cardio: 'Mixed',
  womenContext: '',
  extra: ''
};

describe('MACROS Coach exercise database', () => {
  it('contains a substantial structured library with unique IDs and programming metadata', () => {
    const catalog = getCoachExerciseCatalog();
    const summary = getCoachExerciseCatalogSummary();
    expect(summary.total).toBeGreaterThanOrEqual(70);
    expect(new Set(catalog.map(exercise => exercise.id)).size).toBe(catalog.length);
    expect(catalog.every(exercise => exercise.pattern && exercise.role && exercise.level && exercise.groups.length)).toBe(true);
    expect(Object.keys(summary.movementPatterns).length).toBeGreaterThanOrEqual(8);
  });
});

describe('MACROS Coach engine integration', () => {
  it('uses the local sport blueprint to reserve recovery and sport-practice days', () => {
    const response = generateCoachResponse(baseProfile, 'plan', '');
    expect(response).toContain('DAY 3 — RECOVERY / SPORT PRACTICE');
    expect(response).toContain('Lower-body strength + rotational force');
  });

  it('prints the four-week progression calculated by MACROS rules', () => {
    const response = generateCoachResponse(baseProfile, 'plan', '');
    expect(response).toContain('Week 1 — LEARN');
    expect(response).toContain('Week 2 — BUILD');
    expect(response).toContain('Week 3 — INTENSIFY');
    expect(response).toContain('Week 4 — DELOAD');
  });

  it('uses the poor-recovery progression when a check-in reports fatigue', () => {
    const response = generateCoachResponse(baseProfile, 'plan', 'I am tired, sore and sleeping poorly');
    expect(response).toContain('Recovery is currently poor');
    expect(response).toContain('Volume guide: 70%');
  });
});
