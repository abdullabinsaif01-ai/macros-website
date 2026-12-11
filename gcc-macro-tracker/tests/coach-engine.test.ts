import { describe, expect, it } from 'vitest';
import { generateCoachResponse, getCoachExerciseCatalog, getCoachExerciseCatalogSummary, getMuscleExerciseRecommendations } from '../src/lib/coach-engine';
import { MUSCLE_ANATOMY, TRAINING_TERMS, searchMuscleAnatomy, searchTrainingTerms } from '../src/lib/coach-anatomy';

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

describe('MACROS muscle-to-exercise matching', () => {
  it('returns exercises from the real catalogue that target the selected muscle', () => {
    const quadriceps = getMuscleExerciseRecommendations('quadriceps');
    const names = quadriceps.map(exercise => exercise.name);
    expect(names).toContain('Goblet squat');
    expect(names).toContain('Leg press');
    expect(names).not.toContain('Lat pulldown');
  });

  it('applies equipment, difficulty, sport and goal filters together', () => {
    const results = getMuscleExerciseRecommendations('quadriceps', {
      equipment: 'bodyweight',
      difficulty: 'beginner',
      sport: 'general',
      goal: 'strength'
    });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every(exercise =>
      exercise.equipment.some(tag => /floor|wall|chair|hand|bodyweight|none|outdoor/i.test(tag)) &&
      exercise.level === 'beginner' &&
      exercise.groups.includes('general') &&
      exercise.role === 'compound'
    )).toBe(true);
  });

  it('returns no fabricated results for an unknown muscle identifier', () => {
    expect(getMuscleExerciseRecommendations('made-up-muscle')).toEqual([]);
  });
});

describe('MACROS bilingual anatomy reference', () => {
  it('includes major muscle groups with English and Arabic anatomy labels', () => {
    expect(MUSCLE_ANATOMY.length).toBeGreaterThanOrEqual(20);
    expect(searchMuscleAnatomy('quadriceps')[0].arabic).toContain('رباعية');
    expect(searchMuscleAnatomy('العضلة الصدرية الكبرى')[0].name).toContain('Pectoralis');
  });

  it('includes useful training terms in English and Arabic', () => {
    expect(TRAINING_TERMS.length).toBeGreaterThanOrEqual(25);
    expect(searchTrainingTerms('eccentric')[0].arabic).toContain('تطويلي');
    expect(searchTrainingTerms('مدى الحركة')[0].term).toBe('Range of motion (ROM)');
  });

  it('explains anatomy and terminology through the coach explain mode', () => {
    expect(generateCoachResponse(baseProfile, 'explain', 'muscle anatomy')).toContain('تشريح العضلات');
    expect(generateCoachResponse(baseProfile, 'explain', 'training terms')).toContain('مصطلحات التدريب');
  });
});

describe('MACROS Coach engine integration', () => {
  it('uses an equipment-matched replacement with the same pattern and role', () => {
    const response = generateCoachResponse({ ...baseProfile, equipment: 'Bodyweight only' }, 'plan', '');
    expect(response).toContain('Substitute for: Goblet squat');
  });

  it('does not force knee-loaded exercise substitutions when knee limitations are reported', () => {
    const response = generateCoachResponse({ ...baseProfile, injuries: 'knee pain' }, 'plan', '');
    expect(response).toContain('LIMITATION FILTER');
    expect(response).toContain('knee');
    expect(response).not.toContain('Goblet squat —');
  });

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
