import type { LogDay, SetEntry } from './types';
import { addDays, fmtMonthYear, toKey } from './date';
import { bestE1RM, epley1RM, isLogged, topSet, volume } from './calc';
import { isWorkoutDay } from './logs';
import { exerciseName, isCardio, isTimed, scheduledTemplate } from './program';
import { muscleOf, type Muscle, type Region } from './muscles';

/** A month (0-11) or a whole year to sum up. */
export type Period = { kind: 'month'; year: number; month: number } | { kind: 'year'; year: number };

export interface TopLift { id: string; name: string; sets: number }
export interface PrHit { id: string; name: string; set: SetEntry; date: string }
export interface Archetype { title: string; line: string }

export interface WrapStats {
  period: Period;
  label: string;
  /** Every day in the period up to today. */
  days: string[];
  trained: Set<string>;
  workouts: number;
  /** Gym days in the period (not rest/closed), up to today. */
  gymDays: number;
  sets: number;
  reps: number;
  volumeKg: number;
  /** Longest run of trained gym days; rest days and shields don't break it. */
  bestRun: number;
  /** Month: sets per day of the month. Year: workouts per month. */
  heat: number[];
  top: TopLift[];
  regions: { region: Region; sets: number }[];
  topMuscles: Muscle[];
  prs: PrHit[];
  heaviest: { id: string; name: string; set: SetEntry } | null;
  cardioMin: number;
  avgSteps: number | null;
  weightStart: number | null;
  weightEnd: number | null;
  archetype: Archetype;
}

export function periodRange(p: Period): [string, string] {
  if (p.kind === 'year') return [`${p.year}-01-01`, `${p.year}-12-31`];
  const first = toKey(new Date(p.year, p.month, 1));
  const last = toKey(new Date(p.year, p.month + 1, 0));
  return [first, last];
}

export function periodLabel(p: Period): string {
  return p.kind === 'year' ? `${p.year}` : fmtMonthYear(p.year, p.month);
}

export const samePeriod = (a: Period, b: Period) =>
  a.kind === b.kind && a.year === b.year && (a.kind === 'year' || (b.kind === 'month' && a.month === b.month));

/** Months (newest first) and years that have at least one workout. */
export function periodsWithData(logs: LogDay[]): Period[] {
  const months = new Set<string>();
  const years = new Set<number>();
  for (const l of logs) {
    if (!isWorkoutDay(l)) continue;
    months.add(l.date.slice(0, 7));
    years.add(Number(l.date.slice(0, 4)));
  }
  const out: Period[] = [...months].sort().reverse().map((m) => ({ kind: 'month', year: Number(m.slice(0, 4)), month: Number(m.slice(5, 7)) - 1 }));
  for (const y of [...years].sort().reverse()) out.push({ kind: 'year', year: y });
  return out;
}

/**
 * Which Wrapped to offer today: the current month in its last two days, last month in the first week,
 * the year from 30 Dec to 7 Jan. Null at other times.
 */
export function wrappedDue(today: string): Period | null {
  const y = Number(today.slice(0, 4));
  const m = Number(today.slice(5, 7)) - 1;
  const d = Number(today.slice(8, 10));
  const lastDay = new Date(y, m + 1, 0).getDate();
  if (m === 11 && d >= 30) return { kind: 'year', year: y };
  if (m === 0 && d <= 7) return { kind: 'year', year: y - 1 };
  if (d >= lastDay - 1) return { kind: 'month', year: y, month: m };
  if (d <= 7) return m === 0 ? { kind: 'month', year: y - 1, month: 11 } : { kind: 'month', year: y, month: m - 1 };
  return null;
}

function archetypeFor(s: Omit<WrapStats, 'archetype'>): Archetype {
  if (s.workouts === 0) return { title: 'The Ghost', line: 'The weights are still waiting for you.' };
  const rate = s.gymDays ? s.workouts / s.gymDays : 0;
  if (s.prs.length >= 8) return { title: 'PR Hunter', line: `${s.prs.length} personal records. You don't lift weights, you chase numbers.` };
  if (rate >= 0.85 && s.workouts >= 8) return { title: 'The Machine', line: 'Showed up like it was a job. Never called in sick.' };
  const top = s.regions[0]?.region;
  switch (top) {
    case 'Legs': return { title: 'Leg Day Loyalist', line: 'Never skipped leg day. Stairs fear you.' };
    case 'Chest': return { title: 'Bench Baron', line: 'Monday or not, it was always chest day.' };
    case 'Back': return { title: 'Back Attack', line: 'Built wings, not excuses.' };
    case 'Shoulders': return { title: 'Boulder Shoulders', line: 'Doorways are getting narrower.' };
    case 'Biceps':
    case 'Triceps':
    case 'Forearms': return { title: 'Arm Architect', line: 'Sleeves are now optional.' };
    case 'Core': return { title: 'Core Commander', line: 'Abs are made in the kitchen. Yours were made here too.' };
    default: return { title: 'Iron Regular', line: 'Showing up is the whole secret.' };
  }
}

export function wrapStats(logs: LogDay[], period: Period, today: string): WrapStats {
  const [from, to0] = periodRange(period);
  const to = to0 < today ? to0 : today;
  const byDate = new Map(logs.map((l) => [l.date, l]));
  const days: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);

  // Days before the first entry don't count as missed gym days.
  const started = logs.reduce((m, l) => (l.date < m ? l.date : m), '9999-12-31');
  const trained = new Set<string>();
  let gymDays = 0, sets = 0, reps = 0, volumeKg = 0, cardioMin = 0, run = 0, bestRun = 0;
  const steps: number[] = [];
  const weights: number[] = [];
  const setsBy = new Map<string, number>();
  const volBy = new Map<string, number>();
  const regionSets = new Map<Region, number>();
  const muscleSets = new Map<Muscle, number>();
  const heat = period.kind === 'year' ? new Array<number>(12).fill(0) : new Array<number>(Number(to0.slice(8, 10))).fill(0);
  let heaviest: WrapStats['heaviest'] = null;

  for (const d of days) {
    const l = byDate.get(d);
    const tpl = l?.templateId ?? scheduledTemplate(d);
    if (tpl !== 'REST' && d >= started) gymDays++;
    if (l?.steps) steps.push(l.steps);
    if (l?.weight) weights.push(l.weight);
    if (l?.walk.done) cardioMin += l.walk.min ?? 0;
    if (l?.hiit.done) cardioMin += l.hiit.min ?? 0;
    if (l && isWorkoutDay(l)) {
      trained.add(d);
      run++;
      bestRun = Math.max(bestRun, run);
    } else if (!(tpl === 'REST' || l?.shield || d === today)) run = 0;
    if (!l) continue;
    let daySets = 0;
    for (const [id, list] of Object.entries(l.ex)) {
      const done = list.filter(isLogged);
      if (!done.length) continue;
      daySets += done.length;
      setsBy.set(id, (setsBy.get(id) ?? 0) + done.length);
      const m = muscleOf(id);
      if (m.primary.length) {
        regionSets.set(m.region, (regionSets.get(m.region) ?? 0) + done.length);
        for (const x of m.primary) muscleSets.set(x, (muscleSets.get(x) ?? 0) + done.length);
      }
      if (isCardio(id)) cardioMin += done.reduce((a, x) => a + (x.r ?? 0), 0);
      else if (!isTimed(id)) {
        for (const s of done) reps += s.r ?? 0;
        volumeKg += volume(done);
        volBy.set(id, (volBy.get(id) ?? 0) + volume(done));
        const t = topSet(done);
        if (t && (!heaviest || (t.w ?? 0) > (heaviest.set.w ?? 0))) heaviest = { id, name: exerciseName(id), set: t };
      }
    }
    sets += daySets;
    if (period.kind === 'year') { if (trained.has(d)) heat[Number(d.slice(5, 7)) - 1]! += 1; }
    else heat[Number(d.slice(8, 10)) - 1] = daySets;
  }

  // Personal records: a session in the period that beat every earlier session of that lift (best per lift).
  const prs: PrHit[] = [];
  const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date));
  for (const id of setsBy.keys()) {
    if (isTimed(id) || isCardio(id)) continue;
    let best = 0;
    let hit: PrHit | null = null;
    for (const l of sorted) {
      if (l.date > to) break;
      const done = (l.ex[id] ?? []).filter(isLogged);
      const e = bestE1RM(done);
      if (e <= 0) continue;
      if (l.date >= from && best > 0 && e > best + 1e-9) {
        const top = done.reduce((a, s) => (epley1RM(s.w ?? 0, s.r ?? 0) > epley1RM(a.w ?? 0, a.r ?? 0) ? s : a));
        hit = { id, name: exerciseName(id), set: top, date: l.date };
      }
      best = Math.max(best, e);
    }
    if (hit) prs.push(hit);
  }
  prs.sort((a, b) => (b.set.w ?? 0) - (a.set.w ?? 0));

  // Top lifts are weighted lifts: abs and timed holds come with nearly every workout and would always win.
  const lift = (id: string) => !isTimed(id) && !isCardio(id) && muscleOf(id).region !== 'Core';
  const ranked = [...setsBy.entries()].sort((a, b) => b[1] - a[1] || (volBy.get(b[0]) ?? 0) - (volBy.get(a[0]) ?? 0));
  const top = (ranked.some(([id]) => lift(id)) ? ranked.filter(([id]) => lift(id)) : ranked)
    .slice(0, 5).map(([id, n]) => ({ id, name: exerciseName(id), sets: n }));
  const regions = [...regionSets.entries()].sort((a, b) => b[1] - a[1]).map(([region, n]) => ({ region, sets: n }));
  const topRegion = regions[0]?.region;
  const topMuscles = [...muscleSets.entries()]
    .filter(([m]) => topRegion && muscleOfRegion(m) === topRegion)
    .sort((a, b) => b[1] - a[1]).map(([m]) => m);

  const base = {
    period, label: periodLabel(period), days, trained, workouts: trained.size, gymDays, sets, reps, volumeKg, bestRun, heat,
    top, regions, topMuscles, prs, heaviest, cardioMin,
    avgSteps: steps.length ? Math.round(steps.reduce((a, b) => a + b, 0) / steps.length) : null,
    weightStart: weights[0] ?? null,
    weightEnd: weights.length > 1 ? weights[weights.length - 1]! : null,
  };
  return { ...base, archetype: archetypeFor(base) };
}

const REGION_OF: Record<Muscle, Region> = {
  chestUpper: 'Chest', chestMid: 'Chest', chestLower: 'Chest',
  frontDelt: 'Shoulders', sideDelt: 'Shoulders', rearDelt: 'Shoulders',
  traps: 'Back', midBack: 'Back', lats: 'Back', lowerBack: 'Back',
  biceps: 'Biceps', brachialis: 'Biceps', triceps: 'Triceps', forearmFlex: 'Forearms', forearmExt: 'Forearms',
  absUpper: 'Core', absLower: 'Core', obliques: 'Core',
  quads: 'Legs', adductors: 'Legs', glutes: 'Legs', hamstrings: 'Legs', calves: 'Legs', soleus: 'Legs',
};
const muscleOfRegion = (m: Muscle): Region => REGION_OF[m];

/** "42.3 t is about 7 elephants" style comparison for the volume number. */
export function volumeCompare(kg: number): string {
  const t = kg / 1000;
  if (t >= 12) return `That's ${Math.round(t / 6)} elephants.`;
  if (t >= 3) return `That's ${Math.round(t / 1.4)} cars.`;
  if (t >= 0.5) return `That's ${Math.round(kg / 250)} grand pianos.`;
  if (kg > 0) return `That's ${Math.max(1, Math.round(kg / 20))} plates of 20 kg.`;
  return 'Every rep starts somewhere.';
}
