import { describe, expect, it } from 'vitest';
import { generateTrainingProgram, type ProgramInput } from '../src/lib/planner/program-generator';

const base: ProgramInput = {
  sport: 'Football',
  goal: 'sport-performance',
  level: 'beginner',
  days: 3,
  minutes: 45,
  equipment: 'bodyweight',
  athleteStyle: 'balanced'
};

describe('automatic customer training program', () => {
  it('creates the requested number of sport-specific sessions', () => {
    const plan = generateTrainingProgram(base);
    expect(plan.weeklySessions).toHaveLength(3);
    expect(plan.title).toContain('Football');
    expect(plan.sportFocus).toMatch(/single-leg|lateral/i);
    expect(plan.weeklySessions[0].strength.length).toBeGreaterThan(0);
    expect(plan.progression).toHaveLength(4);
  });

  it('respects the customer schedule and session duration', () => {
    const plan = generateTrainingProgram({ ...base, sport: 'Karting', days: 2, minutes: 60, equipment: 'basic' });
    expect(plan.weeklySessions).toHaveLength(2);
    expect(plan.weeklySessions.every(session => session.duration === 60)).toBe(true);
    expect(plan.equipmentGuidance).toMatch(/dumbbells|resistance bands/i);
  });

  it('adjusts prescriptions for strength and mobility goals', () => {
    const strength = generateTrainingProgram({ ...base, goal: 'strength', level: 'advanced' });
    const mobility = generateTrainingProgram({ ...base, goal: 'mobility' });
    expect(strength.weeklySessions[0].strength[0].reps).toContain('6–10');
    expect(mobility.weeklySessions[0].strength[0].sets).toBe(2);
    expect(mobility.goalGuidance).toMatch(/mobility/i);
  });

  it('creates detailed athlete-inspired circuits for each selected profile', () => {
    const styles = ['brock-lesnar', 'ale-galan', 'rafael-nadal', 'floyd-mayweather', 'usain-bolt'] as const;
    for (const athleteStyle of styles) {
      const plan = generateTrainingProgram({ ...base, athleteStyle, sport: athleteStyle === 'ale-galan' ? 'Padel' : athleteStyle === 'rafael-nadal' ? 'Tennis' : athleteStyle === 'floyd-mayweather' ? 'Boxing' : 'General fitness' });
      expect(plan.title.length).toBeGreaterThan(8);
      expect(plan.styleDescription.length).toBeGreaterThan(30);
      expect(plan.weeklySessions[0].strength).toHaveLength(4);
      expect(plan.weeklySessions[0].circuitRounds).toBe(2);
      expect(plan.weeklySessions[0].stationRestSeconds).toBeGreaterThan(0);
      expect(plan.weeklySessions[0].roundRestSeconds).toBeGreaterThan(0);
    }
  });


  it('supports broad sport categories for customer programme generation', () => {
    for (const sport of ['Striking sports', 'Grappling sports', 'Racket sports', 'Team sports', 'Endurance sports', 'Motorsport'] as const) {
      const plan = generateTrainingProgram({ ...base, sport });
      expect(plan.weeklySessions).toHaveLength(base.days);
      expect(plan.sportFocus.length).toBeGreaterThan(15);
      expect(plan.weeklySessions[0].strength).toHaveLength(4);
    }
  });

  it('clamps unsafe or out-of-range schedule values to supported bounds', () => {
    const plan = generateTrainingProgram({ ...base, days: 9, minutes: 10 });
    expect(plan.weeklySessions).toHaveLength(6);
    expect(plan.weeklySessions[0].duration).toBe(30);
  });
});
