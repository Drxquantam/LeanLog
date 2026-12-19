/**
 * Weekly streak: hit your own goal (say 4 workouts) in a Monday–Sunday week and the streak grows by one.
 * Rest days never matter, a bad day never matters, only the week does.
 *
 * - Week Freezes: you start with 1 and earn 1 more for every 4 weeks hit in a row (hold up to 2).
 *   A missed week uses one automatically, so the streak survives.
 * - Breaks (travel, sick, shaadi…): paused days lower that week's goal in proportion; a fully paused
 *   week is neutral. Paused days also protect the daily streak.
 * - The current week is never a miss until it ends, and the week you start in only counts the days from your first workout.
 */
import type { LogDay, Pause, WeekGoal } from './types';
import { addDays, startOfWeek } from './date';
import { isWorkoutDay } from './logs';
import { isClosedDay } from './program';

export const DEFAULT_GOAL = 4;
export const MAX_FREEZES = 2;
export const START_FREEZES = 1;
export const WEEKS_PER_FREEZE = 4;

export const PAUSE_REASONS = [
  { id: 'travel', label: 'Travel' },
  { id: 'sick', label: 'Sick' },
  { id: 'shaadi', label: 'Shaadi / family' },
  { id: 'exams', label: 'Exams / work' },
  { id: 'other', label: 'Other' },
] as const;
export type PauseReason = (typeof PAUSE_REASONS)[number]['id'];
export const reasonLabel = (r: string) => PAUSE_REASONS.find((x) => x.id === r)?.label ?? 'Break';

/** The pause covering this day, if any. */
export function pauseOn(date: string, pauses: readonly Pause[] | undefined): Pause | null {
  for (const p of pauses ?? []) if (date >= p.from && (p.to === null || date <= p.to)) return p;
  return null;
}

/** The goal in force for the week starting `week` (goal changes apply from the week they were made). */
export function goalFor(week: string, goals: readonly WeekGoal[] | undefined): number {
  let g = goals?.[0]?.goal ?? DEFAULT_GOAL;
  for (const x of goals ?? []) if (x.week <= week) g = x.goal;
  return g;
}

export const currentGoal = (goals: readonly WeekGoal[] | undefined) => goals?.[goals.length - 1]?.goal ?? DEFAULT_GOAL;

/** Record a new goal starting this week (replacing any change already made this week). */
export function setGoal(goals: readonly WeekGoal[] | undefined, today: string, goal: number): WeekGoal[] {
  const week = startOfWeek(today);
  const g = Math.max(1, Math.min(7, Math.round(goal)));
  return [...(goals ?? []).filter((x) => x.week < week), { week, goal: g }];
}

export type WeekStatus = 'hit' | 'frozen' | 'missed' | 'paused' | 'pending';

export interface WeekResult {
  /** Monday of the week. */
  week: string;
  count: number;
  /** Workouts needed after breaks (0 = whole week paused). */
  need: number;
  goal: number;
  status: WeekStatus;
  /** A freeze was earned at the end of this week. */
  earned: boolean;
  /** Why the goal was lowered: a break, or the week you started in. */
  scaled: 'break' | 'start' | null;
}

export interface WeeklyStreak {
  /** Weeks in a row the goal was hit (frozen and paused weeks keep it, add nothing). */
  current: number;
  best: number;
  freezes: number;
  goal: number;
  /** Oldest first, current week last. */
  weeks: WeekResult[];
  thisWeek: WeekResult;
  /** Gym days left in this week including today (closed days and breaks don't count). */
  daysLeft: number;
  /** Weeks hit toward the next freeze (0-3), or null while freezes are full. */
  towardFreeze: number | null;
  pause: Pause | null;
}

export function weeklyStreak(byDate: Map<string, LogDay>, today: string, goals?: readonly WeekGoal[], pauses?: readonly Pause[]): WeeklyStreak {
  const thisMonday = startOfWeek(today);
  let first: string | null = null;
  for (const [d, l] of byDate) if (d <= today && isWorkoutDay(l) && (first === null || d < first)) first = d;
  const weeks: WeekResult[] = [];
  let run = 0, best = 0, freezes = START_FREEZES, sinceFreeze = 0;

  for (let w = first ? startOfWeek(first) : thisMonday; w <= thisMonday; w = addDays(w, 7)) {
    let count = 0, paused = 0, onBreak = false;
    for (let i = 0; i < 7; i++) {
      const d = addDays(w, i);
      const l = byDate.get(d);
      if (l && d <= today && isWorkoutDay(l)) count++;
      else if (pauseOn(d, pauses)) { paused++; onBreak = true; } else if (first !== null && d < first) paused++; // before you started counts like a break
    }
    const goal = goalFor(w, goals);
    // Paused days take their share of the goal away; a workout on a paused day still counts.
    const need = Math.max(0, Math.ceil((goal * (7 - paused)) / 7 - 1e-9));
    const current = w === thisMonday;
    let status: WeekStatus;
    let earned = false;
    if (count >= need && need > 0) {
      status = 'hit';
      run++;
      best = Math.max(best, run);
      if (freezes < MAX_FREEZES && ++sinceFreeze >= WEEKS_PER_FREEZE) {
        freezes++;
        sinceFreeze = 0;
        earned = true;
      }
    } else if (need === 0) status = 'paused';
    else if (current) status = 'pending';
    else if (freezes > 0) {
      status = 'frozen';
      freezes--;
    } else {
      status = 'missed';
      run = 0;
      sinceFreeze = 0;
    }
    if (freezes >= MAX_FREEZES) sinceFreeze = 0;
    weeks.push({ week: w, count, need, goal, status, earned, scaled: need < goal ? (onBreak ? 'break' : 'start') : null });
  }

  const thisWeek = weeks[weeks.length - 1]!;
  let daysLeft = 0;
  for (let d = today; d < addDays(thisMonday, 7); d = addDays(d, 1)) if (!isClosedDay(d) && !pauseOn(d, pauses)) daysLeft++;
  return {
    current: run,
    best,
    freezes,
    goal: currentGoal(goals),
    weeks,
    thisWeek,
    daysLeft,
    towardFreeze: freezes >= MAX_FREEZES ? null : sinceFreeze,
    pause: pauseOn(today, pauses),
  };
}

/** One line for the Today screen. */
export function weekLine(s: WeeklyStreak): string {
  const t = s.thisWeek;
  if (s.pause && t.need === 0) return 'On a break. Your weekly streak is safe.';
  if (t.status === 'hit') return t.count > t.need ? `Goal smashed: ${t.count} this week.` : 'Weekly goal hit. Anything more is bonus.';
  const left = t.need - t.count;
  if (left > s.daysLeft) {
    return s.freezes > 0 && s.current > 0 ? `Not enough days left this week. A Week Freeze will keep your ${s.current}-week streak.` : `Not enough days left to hit ${t.need} this week. Fresh start on Monday.`;
  }
  return `${left} more workout${left > 1 ? 's' : ''} this week to keep the streak${s.daysLeft <= left + 1 ? ', no slack left' : ''}.`;
}
