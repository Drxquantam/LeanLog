import type { Prescription } from './types';
import { getExercise } from './program';

/** Body parts, in the order they're shown when a day trains several. */
export const REGIONS = ['Chest', 'Shoulders', 'Back', 'Biceps', 'Triceps', 'Forearms', 'Legs', 'Core', 'Cardio', 'Other'] as const;
export type Region = (typeof REGIONS)[number];

/** Muscles drawn on the body map. Each lives on the front view, the back view, or both. */
export type Muscle =
  | 'chestUpper' | 'chestMid' | 'chestLower'
  | 'frontDelt' | 'sideDelt' | 'rearDelt'
  | 'traps' | 'midBack' | 'lats' | 'lowerBack'
  | 'biceps' | 'brachialis' | 'triceps' | 'forearmFlex' | 'forearmExt'
  | 'absUpper' | 'absLower' | 'obliques'
  | 'quads' | 'adductors' | 'glutes' | 'hamstrings' | 'calves' | 'soleus';

export const MUSCLE_NAME: Record<Muscle, string> = {
  chestUpper: 'Upper chest', chestMid: 'Mid chest', chestLower: 'Lower chest',
  frontDelt: 'Front delts', sideDelt: 'Side delts', rearDelt: 'Rear delts',
  traps: 'Traps', midBack: 'Mid back (rhomboids)', lats: 'Lats', lowerBack: 'Lower back',
  biceps: 'Biceps', brachialis: 'Brachialis', triceps: 'Triceps', forearmFlex: 'Forearm flexors', forearmExt: 'Forearm extensors',
  absUpper: 'Upper abs', absLower: 'Lower abs', obliques: 'Obliques',
  quads: 'Quads', adductors: 'Inner thigh (adductors)', glutes: 'Glutes', hamstrings: 'Hamstrings', calves: 'Calves', soleus: 'Soleus (lower calf)',
};

export interface MuscleTarget {
  region: Region;
  /** The specific muscle or part of it, in plain words. */
  target: string;
  /** Worked hardest: highlighted solid on the body map. */
  primary: Muscle[];
  /** Helping muscles: highlighted lightly. */
  secondary: Muscle[];
}

const t = (region: Region, target: string, primary: Muscle[], secondary: Muscle[] = []): MuscleTarget => ({ region, target, primary, secondary });

/** Muscle groups a person can pick for an exercise they created. */
export const PRESETS: Record<string, MuscleTarget> = {
  'chest-upper': t('Chest', 'Upper chest', ['chestUpper'], ['frontDelt', 'triceps']),
  'chest-mid': t('Chest', 'Mid chest', ['chestMid'], ['frontDelt', 'triceps']),
  'chest-lower': t('Chest', 'Lower chest', ['chestLower'], ['triceps']),
  'front-delts': t('Shoulders', 'Front delts', ['frontDelt'], ['sideDelt', 'triceps']),
  'side-delts': t('Shoulders', 'Side delts (width)', ['sideDelt']),
  'rear-delts': t('Shoulders', 'Rear delts', ['rearDelt'], ['midBack']),
  traps: t('Back', 'Traps', ['traps']),
  lats: t('Back', 'Lats · back width', ['lats'], ['biceps']),
  'mid-back': t('Back', 'Mid back · thickness', ['midBack'], ['lats', 'biceps']),
  'lower-back': t('Back', 'Lower back', ['lowerBack'], ['glutes']),
  biceps: t('Biceps', 'Biceps', ['biceps'], ['brachialis']),
  brachialis: t('Biceps', 'Brachialis · arm thickness', ['brachialis'], ['biceps', 'forearmFlex']),
  triceps: t('Triceps', 'Triceps', ['triceps']),
  'forearm-flex': t('Forearms', 'Inner forearm · flexors', ['forearmFlex']),
  'forearm-ext': t('Forearms', 'Outer forearm · extensors', ['forearmExt']),
  quads: t('Legs', 'Quads', ['quads'], ['glutes']),
  hamstrings: t('Legs', 'Hamstrings', ['hamstrings'], ['glutes']),
  glutes: t('Legs', 'Glutes', ['glutes'], ['hamstrings']),
  adductors: t('Legs', 'Inner thigh (adductors)', ['adductors']),
  calves: t('Legs', 'Calves', ['calves', 'soleus']),
  'abs-upper': t('Core', 'Upper abs', ['absUpper'], ['absLower']),
  'abs-lower': t('Core', 'Lower abs', ['absLower'], ['absUpper', 'obliques']),
  obliques: t('Core', 'Obliques (side abs)', ['obliques'], ['absUpper']),
  cardio: t('Cardio', 'Heart & lungs · legs', ['quads', 'calves'], ['hamstrings', 'glutes']),
};

/** What each built-in exercise works. */
export const MUSCLES: Record<string, MuscleTarget> = {
  'flat-db-press': t('Chest', 'Mid chest', ['chestMid'], ['frontDelt', 'triceps']),
  'incline-db-press': t('Chest', 'Upper chest', ['chestUpper'], ['frontDelt', 'triceps']),
  'cable-fly': t('Chest', 'Inner chest (squeeze)', ['chestMid'], ['chestUpper', 'chestLower']),
  'machine-or-flat-press': t('Chest', 'Mid chest', ['chestMid'], ['frontDelt', 'triceps']),
  'cable-crossover': t('Chest', 'Lower & inner chest', ['chestLower'], ['chestMid']),

  'seated-db-shoulder-press': t('Shoulders', 'Front delts', ['frontDelt'], ['sideDelt', 'triceps']),
  'arnold-press': t('Shoulders', 'Front & side delts', ['frontDelt', 'sideDelt'], ['triceps']),
  'lateral-raise': t('Shoulders', 'Side delts (width)', ['sideDelt'], ['traps']),
  'rear-delt-fly': t('Shoulders', 'Rear delts', ['rearDelt'], ['midBack']),

  'lat-pulldown': t('Back', 'Lats · back width', ['lats'], ['biceps', 'rearDelt']),
  'assisted-pullup': t('Back', 'Lats · back width', ['lats'], ['biceps', 'midBack']),
  'close-grip-pulldown': t('Back', 'Lower lats', ['lats'], ['biceps']),
  'straight-arm-pulldown': t('Back', 'Lats (isolation)', ['lats'], ['triceps']),
  'seated-cable-row': t('Back', 'Mid back · rhomboids & mid traps', ['midBack'], ['lats', 'biceps']),
  'one-arm-db-row': t('Back', 'Lats & mid back', ['lats', 'midBack'], ['biceps']),
  'barbell-row': t('Back', 'Mid back · thickness', ['midBack', 'lats'], ['lowerBack', 'biceps']),
  'face-pull': t('Back', 'Upper back · rear delts & traps', ['rearDelt', 'traps'], ['midBack']),
  'hip-thrust': t('Legs', 'Glutes', ['glutes'], ['hamstrings', 'lowerBack']),

  'db-curl': t('Biceps', 'Biceps · both heads', ['biceps'], ['brachialis', 'forearmFlex']),
  'incline-db-curl': t('Biceps', 'Biceps long head (peak)', ['biceps'], ['brachialis']),
  'cable-curl': t('Biceps', 'Biceps short head', ['biceps'], ['brachialis']),
  'hammer-curl': t('Biceps', 'Brachialis · arm thickness', ['brachialis'], ['biceps', 'forearmFlex']),

  'rope-pushdown': t('Triceps', 'Triceps lateral head', ['triceps']),
  'triceps-pushdown': t('Triceps', 'Triceps lateral & medial head', ['triceps']),
  'overhead-db-extension': t('Triceps', 'Triceps long head', ['triceps'], ['rearDelt']),
  'skull-crusher': t('Triceps', 'Triceps long & medial head', ['triceps']),

  'reverse-curl': t('Forearms', 'Top of forearm · brachioradialis', ['forearmExt'], ['brachialis']),
  'wrist-curl': t('Forearms', 'Inner forearm · flexors', ['forearmFlex']),
  'reverse-wrist-curl': t('Forearms', 'Outer forearm · extensors', ['forearmExt']),
  'farmers-carry': t('Forearms', 'Grip & traps', ['forearmFlex', 'traps'], ['absUpper', 'obliques']),
  'dead-hang': t('Forearms', 'Grip & shoulder health', ['forearmFlex'], ['lats']),

  'squat-or-leg-press': t('Legs', 'Quads & glutes', ['quads', 'glutes'], ['adductors', 'hamstrings']),
  'leg-press': t('Legs', 'Quads', ['quads'], ['glutes', 'adductors']),
  'leg-extension': t('Legs', 'Quads (isolation)', ['quads']),
  'walking-lunge': t('Legs', 'Quads & glutes', ['quads', 'glutes'], ['hamstrings', 'adductors']),
  'bulgarian-split-squat': t('Legs', 'Quads & glutes, one leg', ['quads', 'glutes'], ['adductors']),
  'romanian-deadlift': t('Legs', 'Hamstrings, glutes & lower back', ['hamstrings', 'glutes'], ['lowerBack']),
  'leg-curl': t('Legs', 'Hamstrings', ['hamstrings'], ['calves']),
  'standing-calf-raise': t('Legs', 'Calves · gastrocnemius', ['calves'], ['soleus']),
  'seated-calf-raise': t('Legs', 'Calves · soleus', ['soleus'], ['calves']),

  'hanging-leg-raise': t('Core', 'Lower abs', ['absLower'], ['obliques', 'absUpper']),
  'cable-crunch': t('Core', 'Upper abs', ['absUpper'], ['absLower']),
  plank: t('Core', 'Deep core', ['absUpper', 'absLower'], ['obliques', 'lowerBack']),

  'push-up': t('Chest', 'Mid chest', ['chestMid'], ['frontDelt', 'triceps', 'absUpper']),
  'pull-up': t('Back', 'Lats · back width', ['lats'], ['biceps', 'midBack', 'rearDelt']),
  'chin-up': t('Back', 'Lats & biceps', ['lats', 'biceps'], ['midBack', 'brachialis']),
  dips: t('Triceps', 'Triceps & lower chest', ['triceps', 'chestLower'], ['frontDelt']),
  'bodyweight-squat': t('Legs', 'Quads & glutes', ['quads', 'glutes'], ['hamstrings', 'calves']),
  burpee: t('Legs', 'Full body · legs & chest', ['quads', 'chestMid'], ['glutes', 'frontDelt', 'triceps', 'absUpper', 'calves']),
  running: t('Cardio', 'Heart & lungs · legs', ['quads', 'calves'], ['hamstrings', 'glutes']),
  cycling: t('Cardio', 'Heart & lungs · quads', ['quads'], ['glutes', 'calves', 'hamstrings']),
  'rowing-machine': t('Cardio', 'Heart & lungs · back & legs', ['midBack', 'quads'], ['lats', 'biceps', 'hamstrings', 'glutes']),
  skipping: t('Cardio', 'Heart & lungs · calves', ['calves'], ['soleus', 'quads', 'forearmFlex']),
};

/** Guess the muscle group from an exercise's name ("Curl (EZ grip)" → biceps). Order matters. */
const RULES: [RegExp, string][] = [
  [/\b(run|runs|running|jog|jogging|sprints?|cycling|cycle|bike|biking|spin|spinning|treadmill|elliptical|cross ?trainer|stair ?master|stair ?climber|stepper|skipping|jump ?rope|swim|swimming|rowing machine|rower|erg|cardio|zumba)\b/, 'cardio'],
  [/glute|hip thrust|bridge|abduct/, 'glutes'],
  [/tricep|push ?down|skull|kick ?back|french press|close grip bench|\bdips?\b/, 'triceps'],
  [/hammer/, 'brachialis'],
  [/reverse (barbell |ez |ezy )?curl|reverse wrist/, 'forearm-ext'],
  [/wrist|forearm|farmer|dead ?hang|pinch|gripper|grip (strength|trainer|squeeze)|^grip$/, 'forearm-flex'],
  [/(leg|hamstring|lying|nordic) curl|\brdl\b|romanian|stiff|good ?morning/, 'hamstrings'],
  [/curl|bicep|preacher|\bez\b|ezy|chin ?up/, 'biceps'],
  [/rear delt|reverse fly|face ?pull|reverse pec|rear fly/, 'rear-delts'],
  [/incline.*(press|fly|bench)|(press|fly|bench).*incline|upper chest/, 'chest-upper'],
  [/decline|lower chest|crossover|chest dip/, 'chest-lower'],
  [/bench|chest|pec|fly|flye|push ?up|press ?up/, 'chest-mid'],
  [/lateral|side raise|upright row/, 'side-delts'],
  [/shoulder|overhead press|military|arnold|front raise|\bohp\b/, 'front-delts'],
  [/shrug|trap/, 'traps'],
  [/pull ?down|pull ?up|\blat\b|lats|pullover/, 'lats'],
  [/row/, 'mid-back'],
  [/deadlift|hyper ?extension|back extension|lower back/, 'lower-back'],
  [/adduct|inner thigh/, 'adductors'],
  [/calf|calves/, 'calves'],
  [/squat|leg press|lunge|leg extension|step ?up|hack|sissy|quad/, 'quads'],
  [/oblique|twist|woodchop|side bend/, 'obliques'],
  [/leg raise|knee raise|reverse crunch|lower ab/, 'abs-lower'],
  [/crunch|\babs?\b|sit ?up|plank|core|ab wheel|rollout/, 'abs-upper'],
];

export function guessPreset(name: string): string | null {
  const n = name.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ');
  for (const [re, key] of RULES) if (re.test(n)) return key;
  return null;
}

const OTHER: MuscleTarget = { region: 'Other', target: '', primary: [], secondary: [] };

export function muscleOf(exerciseId: string): MuscleTarget {
  const builtIn = MUSCLES[exerciseId];
  if (builtIn) return builtIn;
  const ex = getExercise(exerciseId);
  if (!ex) return OTHER;
  const key = ex.muscle ?? guessPreset(ex.name);
  return (key && PRESETS[key]) || OTHER;
}

/**
 * Group a workout's exercises by body part. Groups appear in the order their first exercise does,
 * and exercises keep their planned order inside a group (big lifts stay first).
 */
export function groupByRegion(items: Prescription[]): { region: Region; items: Prescription[] }[] {
  const groups: { region: Region; items: Prescription[] }[] = [];
  for (const p of items) {
    const region = muscleOf(p.exerciseId).region;
    const g = groups.find((x) => x.region === region);
    if (g) g.items.push(p);
    else groups.push({ region, items: [p] });
  }
  return groups;
}
