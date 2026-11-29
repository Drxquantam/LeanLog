import type { Prescription } from './types';

/** Body parts, in the order they're shown when a day trains several. */
export const REGIONS = ['Chest', 'Shoulders', 'Back', 'Biceps', 'Triceps', 'Forearms', 'Legs', 'Core', 'Other'] as const;
export type Region = (typeof REGIONS)[number];

export interface MuscleTarget {
  region: Region;
  /** The specific muscle or part of it, in plain words. */
  target: string;
}

/** What each built-in exercise mainly works. Custom exercises fall under "Other". */
export const MUSCLES: Record<string, MuscleTarget> = {
  'flat-db-press': { region: 'Chest', target: 'Mid chest' },
  'incline-db-press': { region: 'Chest', target: 'Upper chest' },
  'cable-fly': { region: 'Chest', target: 'Inner chest (squeeze)' },
  'machine-or-flat-press': { region: 'Chest', target: 'Mid chest' },
  'cable-crossover': { region: 'Chest', target: 'Lower & inner chest' },

  'seated-db-shoulder-press': { region: 'Shoulders', target: 'Front delts' },
  'arnold-press': { region: 'Shoulders', target: 'Front & side delts' },
  'lateral-raise': { region: 'Shoulders', target: 'Side delts (width)' },
  'rear-delt-fly': { region: 'Shoulders', target: 'Rear delts' },

  'lat-pulldown': { region: 'Back', target: 'Lats · back width' },
  'assisted-pullup': { region: 'Back', target: 'Lats · back width' },
  'close-grip-pulldown': { region: 'Back', target: 'Lower lats' },
  'straight-arm-pulldown': { region: 'Back', target: 'Lats (isolation)' },
  'seated-cable-row': { region: 'Back', target: 'Mid back · rhomboids & mid traps' },
  'one-arm-db-row': { region: 'Back', target: 'Lats & mid back' },
  'barbell-row': { region: 'Back', target: 'Mid back · thickness' },
  'face-pull': { region: 'Back', target: 'Upper back · rear delts & traps' },
  'hip-thrust': { region: 'Legs', target: 'Glutes & lower back' },

  'db-curl': { region: 'Biceps', target: 'Biceps · both heads' },
  'incline-db-curl': { region: 'Biceps', target: 'Biceps long head (peak)' },
  'cable-curl': { region: 'Biceps', target: 'Biceps short head' },
  'hammer-curl': { region: 'Biceps', target: 'Brachialis · arm thickness' },

  'rope-pushdown': { region: 'Triceps', target: 'Triceps lateral head' },
  'triceps-pushdown': { region: 'Triceps', target: 'Triceps lateral & medial head' },
  'overhead-db-extension': { region: 'Triceps', target: 'Triceps long head' },
  'skull-crusher': { region: 'Triceps', target: 'Triceps long & medial head' },

  'reverse-curl': { region: 'Forearms', target: 'Top of forearm · brachioradialis' },
  'wrist-curl': { region: 'Forearms', target: 'Inner forearm · flexors' },
  'reverse-wrist-curl': { region: 'Forearms', target: 'Outer forearm · extensors' },
  'farmers-carry': { region: 'Forearms', target: 'Grip & traps' },
  'dead-hang': { region: 'Forearms', target: 'Grip & shoulder health' },

  'squat-or-leg-press': { region: 'Legs', target: 'Quads & glutes' },
  'leg-press': { region: 'Legs', target: 'Quads' },
  'leg-extension': { region: 'Legs', target: 'Quads (isolation)' },
  'walking-lunge': { region: 'Legs', target: 'Quads & glutes' },
  'bulgarian-split-squat': { region: 'Legs', target: 'Quads & glutes, one leg' },
  'romanian-deadlift': { region: 'Legs', target: 'Hamstrings, glutes & lower back' },
  'leg-curl': { region: 'Legs', target: 'Hamstrings' },
  'standing-calf-raise': { region: 'Legs', target: 'Calves · gastrocnemius' },
  'seated-calf-raise': { region: 'Legs', target: 'Calves · soleus' },

  'hanging-leg-raise': { region: 'Core', target: 'Lower abs' },
  'cable-crunch': { region: 'Core', target: 'Upper abs' },
  plank: { region: 'Core', target: 'Deep core' },
};

export function muscleOf(exerciseId: string): MuscleTarget {
  return MUSCLES[exerciseId] ?? { region: 'Other', target: '' };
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
