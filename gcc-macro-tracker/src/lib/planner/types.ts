export type TrainingLevel = 'beginner' | 'intermediate' | 'advanced';
export type TrainingGoal = 'performance' | 'general-fitness' | 'fat-loss' | 'muscle-gain' | 'event-prep' | 'injury-return' | 'healthy-ageing';
export type TrainingTemplate = 'female' | 'male' | 'neutral';
export type SeasonPhase = 'off-season' | 'pre-season' | 'in-season' | 'event-taper' | 'transition';

export interface TrainingProfile {
  primarySport: string;
  secondarySports: string[];
  level: TrainingLevel;
  goal: TrainingGoal;
  template: TrainingTemplate;
  age?: number;
  daysPerWeek: number;
  minutesPerSession: 30 | 45 | 60 | 75 | 90;
  preferredDays: string[];
  weekStart: 'Saturday' | 'Sunday' | 'Monday';
  equipment: string[];
  limitations: string[];
  screeningClearance: 'not-screened' | 'red-flag-pending' | 'cleared';
  currentWeeklyMinutes: number;
}

export interface PlannerRule {
  id: string;
  priority: 'required' | 'recommended' | 'safety' | 'age-gated';
  why: string;
}

export interface PlannedExercise {
  exerciseId: string;
  sets?: number;
  reps?: string;
  durationSeconds?: number;
  intensity?: string;
  tempo?: string;
  restSeconds?: number;
  cues: string[];
  picture: string;
  why: string;
}

export interface SessionBlock {
  id: string;
  kind: 'warmup' | 'skill' | 'power' | 'strength' | 'conditioning' | 'prehab' | 'cooldown';
  title: string;
  minutes: number;
  exercises: PlannedExercise[];
}

export interface PlannedSession {
  id: string;
  date: string;
  sport: string;
  minutes: number;
  status: 'draft' | 'needs-review' | 'approved' | 'completed' | 'skipped';
  blocks: SessionBlock[];
  appliedRules: PlannerRule[];
  reviewedBy: string | null;
  reviewedAt: string | null;
}

export interface TrainingPlan {
  id: string;
  version: number;
  createdAt: string;
  profile: TrainingProfile;
  sessions: PlannedSession[];
  professionalReview: 'not-reviewed' | 'reviewed';
}
