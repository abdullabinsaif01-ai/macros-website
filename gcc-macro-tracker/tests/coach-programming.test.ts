import { describe, expect, it } from 'vitest';
import { buildFourWeekProgression, buildWeeklyBlueprint, selectExerciseRotation } from '../src/lib/coach-programming';

describe('MACROS local programming engine', () => {
  it('builds a schedule matching the selected training days', () => {
    const plan = buildWeeklyBlueprint('motorsport', 4, 45, 'intermediate', 3);
    expect(plan).toHaveLength(4);
    expect(plan[0].emphasis).toMatch(/trunk|posterior|strength/i);
    expect(plan[3].kind).toBe('recovery');
  });
  it('limits beginner weekly strength exposure', () => {
    const plan = buildWeeklyBlueprint('striking', 6, 60, 'beginner', 2);
    expect(plan.filter(x => x.kind === 'strength').length).toBeLessThanOrEqual(3);
  });
  it('creates a four-week learn, build, intensify and deload cycle', () => {
    const weeks = buildFourWeekProgression('intermediate');
    expect(weeks.map(x => x.phase)).toEqual(['learn', 'build', 'intensify', 'deload']);
    expect(weeks[3].volumeMultiplier).toBeLessThan(weeks[2].volumeMultiplier);
  });
  it('reduces volume when recovery is poor', () => {
    const weeks = buildFourWeekProgression('advanced', 'poor');
    expect(weeks[1].volumeMultiplier).toBeLessThanOrEqual(0.7);
  });
  it('rotates exercises between sessions without mutating the library', () => {
    const library = ['squat', 'hinge', 'push', 'pull', 'carry', 'core'];
    const first = selectExerciseRotation(library, 0, 3);
    const second = selectExerciseRotation(library, 1, 3);
    expect(first).not.toEqual(second);
    expect(library).toHaveLength(6);
  });
});
