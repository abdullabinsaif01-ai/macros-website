import { describe, expect, it } from 'vitest';
import { createPlannerDraft } from '../src/lib/planner';
import type { TrainingProfile } from '../src/lib/planner/types';

const profile: TrainingProfile = {
  primarySport: 'padel', secondarySports: [], level: 'beginner', goal: 'general-fitness',
  template: 'neutral', daysPerWeek: 3, minutesPerSession: 45, preferredDays: ['Sunday', 'Tuesday', 'Thursday'],
  weekStart: 'Saturday', equipment: ['court'], limitations: [], screeningClearance: 'cleared', currentWeeklyMinutes: 90
};

describe('planner draft scaffold', () => {
  it('creates an unsigned, empty draft contract until sport templates are authored', () => {
    const draft = createPlannerDraft({ profile, startDate: '2026-12-12', seed: 7 });
    expect(draft.professionalReview).toBe('not-reviewed');
    expect(draft.sessions).toEqual([]);
    expect(draft.profile.primarySport).toBe('padel');
  });
  it('blocks generation until screening is cleared', () => {
    expect(() => createPlannerDraft({ profile: { ...profile, screeningClearance: 'red-flag-pending' }, startDate: '2026-12-12', seed: 7 })).toThrow(/screening/i);
  });
});
