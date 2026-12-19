/** Personal records for the share card: weighted lifts by estimated 1RM, bodyweight and timed moves by reps/seconds. */
import type { SetEntry } from './types';
import { bestE1RM, epley1RM, isLogged } from './calc';
import { isCardio, isTimed } from './program';

export interface PRInfo {
  /** e1rm: weighted lift · reps: bodyweight reps · secs: longest hold. */
  kind: 'e1rm' | 'reps' | 'secs';
  /** Today's best set. */
  set: SetEntry;
  /** Score being compared: e1RM in kg, reps, or seconds. */
  score: number;
  prev: { set: SetEntry; score: number; date: string };
  /** How many earlier sessions this beats (all of them). */
  sessions: number;
}

interface Session { date: string; sets: SetEntry[] }

const weighted = (sets: SetEntry[]) => sets.some((s) => isLogged(s) && (s.w ?? 0) > 0);

function bestOf(sets: SetEntry[], kind: PRInfo['kind']): { set: SetEntry; score: number } | null {
  let best: { set: SetEntry; score: number } | null = null;
  for (const s of sets) {
    if (!isLogged(s)) continue;
    const score = kind === 'e1rm' ? ((s.w ?? 0) > 0 ? epley1RM(s.w!, s.r!) : 0) : (s.w ?? 0) > 0 ? 0 : s.r!;
    if (score > 0 && (!best || score > best.score + 1e-9)) best = { set: s, score };
  }
  return best;
}

/**
 * The PR set today, or null. Matches isPR() for weighted lifts; bodyweight and timed moves need more
 * reps/seconds than ever before (with no added weight). Cardio and first sessions never count.
 */
export function prInfo(exerciseId: string, current: SetEntry[], earlier: Session[]): PRInfo | null {
  if (isCardio(exerciseId) || earlier.length === 0) return null;
  const kind: PRInfo['kind'] = weighted(current) ? 'e1rm' : isTimed(exerciseId) ? 'secs' : 'reps';
  if (kind === 'e1rm' && bestE1RM(current) <= 0) return null;
  const now = bestOf(current, kind);
  if (!now) return null;
  let prev: PRInfo['prev'] | null = null;
  for (const s of earlier) {
    const b = bestOf(s.sets, kind);
    if (b && (!prev || b.score > prev.score + 1e-9)) prev = { ...b, date: s.date };
  }
  if (!prev || now.score <= prev.score + 1e-9) return null;
  return { kind, set: now.set, score: now.score, prev, sessions: earlier.length };
}

/** "+2.5 kg", "+3 reps", "+15 sec". */
export function prGain(p: PRInfo): string {
  const d = p.score - p.prev.score;
  if (p.kind === 'e1rm') return `+${Math.round(d * 2) / 2 || 0.5} kg`;
  return `+${Math.round(d)} ${p.kind === 'secs' ? 'sec' : d === 1 ? 'rep' : 'reps'}`;
}
