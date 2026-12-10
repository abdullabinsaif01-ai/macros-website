import type { TrainingLevel } from './types';

export type ExercisePattern = 'squat' | 'hinge' | 'push' | 'pull' | 'lunge' | 'carry' | 'rotation' | 'locomotion' | 'mobility' | 'landing' | 'core';
export type ExerciseCategory = 'warmup' | 'strength' | 'conditioning' | 'prehab' | 'mobility' | 'skill';

export interface ExerciseDefinition {
  id: string;
  name: string;
  nameAr: string;
  category: ExerciseCategory;
  patterns: ExercisePattern[];
  level: TrainingLevel;
  equipment: string[];
  primaryMuscles: string[];
  instructions: string[];
  cues: string[];
  regression: string;
  progression: string;
  illustration: string;
  source: { title: string; url: string };
  reviewed: false;
}

const source = {
  title: 'American College of Sports Medicine — Exercise is Medicine resources',
  url: 'https://www.exerciseismedicine.org/'
};

/**
 * Educational starter catalogue. Entries are not individualized prescriptions
 * and are not clinically reviewed. Stop if an exercise causes pain, dizziness,
 * chest discomfort or unusual breathlessness and seek appropriate help.
 */
export const exerciseLibrary: ExerciseDefinition[] = [
  {
    id: 'bodyweight-squat', name: 'Bodyweight squat', nameAr: 'القرفصاء بوزن الجسم',
    category: 'strength', patterns: ['squat'], level: 'beginner', equipment: [],
    primaryMuscles: ['quadriceps', 'glutes'],
    instructions: ['Stand with feet around shoulder width.', 'Sit hips down and back within a comfortable range.', 'Keep the whole foot grounded, then stand smoothly.'],
    cues: ['Move with control.', 'Keep knees tracking in line with toes.', 'Use a comfortable depth.'],
    regression: 'Sit-to-stand from a stable chair.', progression: 'Goblet squat with a light load.',
    illustration: 'squat', source, reviewed: false
  },
  {
    id: 'hip-hinge', name: 'Hip hinge', nameAr: 'مفصل الورك',
    category: 'strength', patterns: ['hinge'], level: 'beginner', equipment: [],
    primaryMuscles: ['hamstrings', 'glutes'],
    instructions: ['Stand tall with soft knees.', 'Reach hips backwards while keeping the spine comfortable and neutral.', 'Return to standing by bringing hips forward.'],
    cues: ['Think hips back, not knees forward.', 'Keep the movement small and controlled.'],
    regression: 'Practice the movement facing away from a wall and reach hips toward it.', progression: 'Use a light dumbbell Romanian deadlift.',
    illustration: 'hinge', source, reviewed: false
  },
  {
    id: 'incline-push-up', name: 'Incline push-up', nameAr: 'تمرين الضغط المائل',
    category: 'strength', patterns: ['push'], level: 'beginner', equipment: ['stable bench or wall'],
    primaryMuscles: ['chest', 'shoulders', 'triceps'],
    instructions: ['Place hands on a stable elevated surface.', 'Keep body in a comfortable straight line.', 'Bend elbows to lower chest toward the surface, then press away.'],
    cues: ['Use a stable surface.', 'Keep elbows at a comfortable angle.', 'Avoid sagging through the hips.'],
    regression: 'Wall push-up.', progression: 'Lower the hand support gradually.',
    illustration: 'push-up', source, reviewed: false
  },
  {
    id: 'glute-bridge', name: 'Glute bridge', nameAr: 'جسر الأرداف',
    category: 'strength', patterns: ['hinge'], level: 'beginner', equipment: ['exercise mat'],
    primaryMuscles: ['glutes', 'hamstrings'],
    instructions: ['Lie on your back with knees bent and feet flat.', 'Gently lift hips until shoulders, hips and knees form a comfortable line.', 'Pause briefly, then lower with control.'],
    cues: ['Avoid arching the lower back.', 'Keep ribs relaxed.', 'Use a pain-free range.'],
    regression: 'Short-range bridge.', progression: 'Single-leg bridge only when control is consistent.',
    illustration: 'bridge', source, reviewed: false
  },
  {
    id: 'reverse-lunge', name: 'Reverse lunge', nameAr: 'اندفاع خلفي',
    category: 'strength', patterns: ['lunge'], level: 'intermediate', equipment: [],
    primaryMuscles: ['quadriceps', 'glutes'],
    instructions: ['Stand tall near a support if needed.', 'Step one foot backwards and lower only as far as comfortable.', 'Push through the front foot to return.'],
    cues: ['Keep the front foot grounded.', 'Move slowly and stay balanced.', 'Use support if needed.'],
    regression: 'Supported split-stance mini squat.', progression: 'Add light hand weights.',
    illustration: 'lunge', source, reviewed: false
  },
  {
    id: 'bird-dog', name: 'Bird dog', nameAr: 'تمرين الطائر والكلب',
    category: 'prehab', patterns: ['core'], level: 'beginner', equipment: ['exercise mat'],
    primaryMuscles: ['trunk', 'glutes'],
    instructions: ['Start on hands and knees.', 'Reach opposite arm and leg away without rotating the trunk.', 'Return slowly and alternate sides.'],
    cues: ['Keep hips level.', 'Reach long rather than high.', 'Breathe normally.'],
    regression: 'Move one arm or one leg at a time.', progression: 'Add a brief pause at full reach.',
    illustration: 'bird-dog', source, reviewed: false
  },
  {
    id: 'calf-raise', name: 'Standing calf raise', nameAr: 'رفع الساق واقفاً',
    category: 'strength', patterns: ['locomotion'], level: 'beginner', equipment: ['stable support'],
    primaryMuscles: ['calves'],
    instructions: ['Stand holding a stable support lightly.', 'Rise onto the balls of both feet.', 'Lower slowly until heels return to the floor.'],
    cues: ['Keep ankles aligned.', 'Use a controlled range.', 'Avoid bouncing.'],
    regression: 'Use a smaller range while seated.', progression: 'Progress to single-leg only with good balance.',
    illustration: 'calf-raise', source, reviewed: false
  },
  {
    id: 'marching-warmup', name: 'March in place', nameAr: 'المشي في المكان',
    category: 'warmup', patterns: ['locomotion'], level: 'beginner', equipment: [],
    primaryMuscles: ['hip flexors', 'calves'],
    instructions: ['Stand tall with space around you.', 'March gently, alternating legs.', 'Build pace gradually while staying able to speak comfortably.'],
    cues: ['Start easy.', 'Land softly.', 'Keep breathing steady.'],
    regression: 'Slow alternating heel lifts.', progression: 'Increase pace or add gentle arm swings.',
    illustration: 'march', source, reviewed: false
  },
  {
    id: 'lateral-shuffle', name: 'Lateral shuffle', nameAr: 'التحرك الجانبي',
    category: 'conditioning', patterns: ['locomotion'], level: 'intermediate', equipment: [],
    primaryMuscles: ['glutes', 'quadriceps', 'calves'],
    instructions: ['Start in a comfortable athletic stance.', 'Take small controlled steps sideways.', 'Change direction smoothly without crossing feet.'],
    cues: ['Keep steps short.', 'Stay balanced.', 'Use a clear, non-slippery surface.'],
    regression: 'Side steps at walking pace.', progression: 'Add a short planned change-of-direction pattern.',
    illustration: 'shuffle', source, reviewed: false
  },
  {
    id: 'dead-bug', name: 'Dead bug', nameAr: 'تمرين الحشرة الميتة',
    category: 'prehab', patterns: ['core'], level: 'beginner', equipment: ['exercise mat'],
    primaryMuscles: ['trunk'],
    instructions: ['Lie on your back with arms up and knees bent.', 'Slowly lower one heel and the opposite arm only as far as you can control.', 'Return and alternate sides.'],
    cues: ['Keep breathing.', 'Move slowly.', 'Shorten the range if the back arches.'],
    regression: 'Heel taps with arms resting.', progression: 'Extend the leg farther while maintaining control.',
    illustration: 'dead-bug', source, reviewed: false
  },
  {
    id: 'single-leg-balance', name: 'Single-leg balance', nameAr: 'التوازن على ساق واحدة',
    category: 'prehab', patterns: ['locomotion'], level: 'beginner', equipment: ['stable support'],
    primaryMuscles: ['foot and ankle stabilisers', 'glutes'],
    instructions: ['Stand near a stable support.', 'Shift weight onto one foot and lift the other slightly.', 'Hold a steady position, then switch sides.'],
    cues: ['Keep a soft knee.', 'Look at a fixed point.', 'Use fingertip support as needed.'],
    regression: 'Tandem stance with both feet on the floor.', progression: 'Reduce hand support before changing the surface.',
    illustration: 'balance', source, reviewed: false
  },
  {
    id: 'open-book-rotation', name: 'Open-book rotation', nameAr: 'دوران الكتاب المفتوح',
    category: 'mobility', patterns: ['rotation', 'mobility'], level: 'beginner', equipment: ['exercise mat'],
    primaryMuscles: ['thoracic mobility'],
    instructions: ['Lie on your side with knees comfortably bent and arms together.', 'Open the top arm across the body while allowing the upper trunk to rotate.', 'Return slowly and repeat on the other side.'],
    cues: ['Keep knees comfortably stacked.', 'Move within a comfortable range.', 'Do not force the stretch.'],
    regression: 'Use a smaller arm arc.', progression: 'Pause gently at the comfortable end range.',
    illustration: 'rotation', source, reviewed: false
  }
];
