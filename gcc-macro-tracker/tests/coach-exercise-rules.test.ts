import { describe, expect, it } from 'vitest';
import { classifyExercise, detectLimitationRegions, isExerciseSuitableForLimitations, movementPattern, prescribeExercise, selectDiverseExercises } from '../src/lib/coach-exercise-rules';

describe('MACROS exercise intelligence', () => {
  it('classifies explosive movements as power work', () => {
    expect(classifyExercise('Medicine-ball rotational throw')).toBe('power');
    expect(classifyExercise('Skater jump / lateral bound')).toBe('power');
  });

  it('uses strength prescriptions for compound movements', () => {
    const beginner = prescribeExercise('Goblet squat', 'beginner');
    const advanced = prescribeExercise('Goblet squat', 'advanced');
    expect(beginner.role).toBe('compound');
    expect(beginner.sets).toBe(2);
    expect(beginner.reps).toBe('8-10');
    expect(advanced.sets).toBe(4);
    expect(advanced.reps).toBe('5-8');
  });

  it('does not prescribe failure for power work', () => {
    const result = prescribeExercise('Medicine-ball rotational throw', 'elite');
    expect(result.rest).toBe('120-180 sec');
    expect(result.effort).toMatch(/stop before speed/i);
  });

  it('prescribes mobility and isometrics differently from strength', () => {
    expect(prescribeExercise('Hip 90/90 mobility', 'intermediate').role).toBe('mobility');
    expect(prescribeExercise('Plank / side plank', 'intermediate').role).toBe('isometric');
    expect(prescribeExercise('Romanian deadlift', 'intermediate').role).toBe('compound');
  });

  it('keeps conditioning prescription separate from resistance sets', () => {
    const result = prescribeExercise('Zone 2 cycling or brisk walk', 'beginner');
    expect(result.role).toBe('conditioning');
    expect(result.reps).toContain('min');
    expect(result.progression).toMatch(/duration|time/i);
  });
  it('recognises movement patterns and prioritises variety in a session', () => {
    const candidates = [
      { name: 'Goblet squat' },
      { name: 'Goblet box squat' },
      { name: 'Romanian deadlift' },
      { name: 'Push-up' },
      { name: 'Single-arm dumbbell row' }
    ];
    expect(movementPattern('Goblet squat')).toBe('squat');
    expect(movementPattern('Copenhagen plank')).toBe('prehab');
    expect(movementPattern('Jump rope')).toBe('conditioning');
    const selected = selectDiverseExercises(candidates, x => x.name, 4);
    expect(selected.map(x => x.name)).toEqual([
      'Goblet squat', 'Romanian deadlift', 'Push-up', 'Single-arm dumbbell row'
    ]);
  });

  it('detects common limitation regions and filters matching movement patterns', () => {
    expect(detectLimitationRegions('history of knee pain')).toContain('knee');
    expect(detectLimitationRegions('shoulder and wrist discomfort')).toEqual(['shoulder','wrist']);
    expect(isExerciseSuitableForLimitations('Goblet squat','Quads, glutes','squat','knee pain')).toBe(false);
    expect(isExerciseSuitableForLimitations('Dumbbell bench press','Chest, triceps','push','shoulder pain')).toBe(false);
    expect(isExerciseSuitableForLimitations('Romanian deadlift','Hamstrings, glutes','hinge','knee pain')).toBe(true);
    expect(isExerciseSuitableForLimitations('Neck isometric holds','Neck muscles','prehab','neck pain')).toBe(false);
  });

});
