import type { PlannedSession, TrainingPlan, TrainingProfile } from './types';

export interface PlannerInput {
  profile: TrainingProfile;
  startDate: string;
  seed: number;
}

/**
 * Milestone 1 contract only. Sport-authored session templates and safety filters
 * are introduced before this function is allowed to generate a client plan.
 */
export function createPlannerDraft(input: PlannerInput): TrainingPlan {
  if (input.profile.screeningClearance !== 'cleared') {
    throw new Error('Training plan generation requires completed screening and clearance.');
  }
  if (!input.profile.primarySport.trim()) throw new Error('A primary sport is required.');
  if (input.profile.daysPerWeek < 1 || input.profile.daysPerWeek > 6) {
    throw new Error('Training days must be between 1 and 6.');
  }
  const sessions: PlannedSession[] = [];
  return {
    id: `draft-${input.seed.toString(36)}`,
    version: 1,
    createdAt: new Date().toISOString(),
    profile: input.profile,
    sessions,
    professionalReview: 'not-reviewed'
  };
}
