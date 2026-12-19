export type TemplateId = 'CS-A' | 'BB-A' | 'LT-A' | 'CS-B' | 'BB-B' | 'LT-B' | 'REST';

/**
 * One set. `w` = kg (null for bodyweight), `r` = reps, seconds for timed exercises, or minutes for
 * cardio. `d` = distance in km (cardio only, optional).
 */
export interface SetEntry {
  w: number | null;
  r: number | null;
  d?: number | null;
}

export interface HiitLog {
  done: boolean;
  min: number | null;
  rounds: number | null;
  rpe: number | null;
  machine: Machine | null;
}

export type Machine = 'bike' | 'rower' | 'treadmill';

export interface WalkLog {
  done: boolean;
  min: number | null;
  incline: number | null;
}

export interface LogDay {
  /** YYYY-MM-DD, local time. Primary key. */
  date: string;
  templateId: TemplateId;
  done: boolean;
  /** Chose to skip this workout: the rotation moves on to the next one. */
  skipped: boolean;
  /** Workout chosen for this day instead of the rotation's (today or earlier). The rotation continues from it. */
  pick: TemplateId | null;
  /** A Streak Shield was used here: a missed gym day that doesn't break the streak (5 per month). */
  shield: boolean;
  ex: Record<string, SetEntry[]>;
  hiit: HiitLog;
  walk: WalkLog;
  steps: number | null;
  cal: number | null;
  protein: number | null;
  weight: number | null;
  notes: string;
}

/** A break: travel, sick, shaadi… `to` null = still on it. Paused days don't count against streaks. */
export interface Pause {
  from: string;
  to: string | null;
  reason: string;
}

/** Weekly workout goal, in force from the week starting `week` (a Monday). */
export interface WeekGoal {
  week: string;
  goal: number;
}

export interface Baseline {
  w: number;
  r: number;
}

export interface Settings {
  steps: number;
  cal: number;
  protein: number;
  startWeight: number;
  heightCm: number;
  goalWeight: number;
  baselines: Record<string, Baseline>;
  restTimer: boolean;
  restSeconds: number;
  /** Name printed on the gym card. */
  name: string;
  /** Highest card tier whose unlock animation has been shown. */
  seenTier: string;
  /** User edits to the program. A key present here replaces that block's default exercises. */
  program: ProgramOverrides;
  /** Exercises the user created. */
  customExercises: Record<string, Exercise>;
  /** The day the workout rotation starts (a CS-A day). Set automatically on first use. */
  rotationStart: string | null;
  /** The gym's weekly off days (always rest), 0 = Monday … 6 = Sunday. */
  offDays: number[];
  /** Index into the rotation for the workout on `rotationStart` (0 = Chest A). */
  startSlot: number;
  /** Speech recognition language for voice logging (en-IN handles Hinglish; hi-IN for Hindi). */
  voiceLang: 'en-IN' | 'hi-IN';
  /** Speak confirmations back (through earbuds if connected). */
  voiceReplies: boolean;
  /** The first-run setup (gym days, today's workout) has been answered. */
  setupDone: boolean;
  /** Weekly goal history; the last entry is the current goal. Empty = default (4). */
  weeklyGoals: WeekGoal[];
  /** Breaks (travel, sick, shaadi). */
  pauses: Pause[];
  /** Internal: version of the scheduling rules the stored days were labelled with. */
  scheduleVersion: number;
}

/** Editable blocks: each workout template plus the shared abs block. */
export type BlockId = Exclude<TemplateId, 'REST'> | 'ABS';
export type ProgramOverrides = Partial<Record<BlockId, Prescription[]>>;

/** reps: weight × reps (reps only if `bodyweight`) · timed: seconds · cardio: minutes (+ km). */
export type ExerciseKind = 'reps' | 'timed' | 'cardio';

export interface Exercise {
  id: string;
  name: string;
  kind: ExerciseKind;
  /** Bodyweight movements hide or de-emphasise the kg field. */
  bodyweight?: boolean;
  /** For exercises the user created: the muscle group it trains (a key of PRESETS in muscles.ts). */
  muscle?: string;
}

export interface Prescription {
  exerciseId: string;
  sets: number;
  /** e.g. "8-10", "10 each side", "40 sec", "max time" */
  target: string;
}

export interface Template {
  id: TemplateId;
  code: 'CS' | 'BB' | 'LT' | 'OFF';
  name: string;
  short: string;
  items: Prescription[];
  abs: boolean;
  cardio: CardioPlan;
}

export type CardioPlan = 'hiit' | 'incline' | 'easy-walk' | 'none';
