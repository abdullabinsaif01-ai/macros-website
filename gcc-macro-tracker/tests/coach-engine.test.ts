import { describe, expect, it } from 'vitest';
import { generateCoachResponse, getCoachExerciseCatalog, getCoachExerciseCatalogSummary } from '../src/lib/coach-engine';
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
