import { describe, expect, it } from 'vitest';
import type { LogDay, SetEntry } from './types';
import { emptyLog } from './logs';
import { periodsWithData, volumeCompare, wrappedDue, wrapStats } from './wrapped';

const sets = (...p: [number, number][]): SetEntry[] => p.map(([w, r]) => ({ w, r }) as SetEntry);
const day = (date: string, ex: Record<string, SetEntry[]>, extra: Partial<LogDay> = {}): LogDay => ({ ...emptyLog(date, 'CS-A'), ex, ...extra });

const logs: LogDay[] = [
  day('2026-10-28', { 'flat-db-press': sets([20, 10]) }),
  day('2026-11-02', { 'flat-db-press': sets([22, 10], [22, 8]), 'lat-pulldown': sets([50, 10]) }, { weight: 80, steps: 8000 }),
  day('2026-11-03', { 'lat-pulldown': sets([50, 10], [55, 8]), 'seated-cable-row': sets([40, 12]) }, { steps: 10000 }),
  day('2026-11-04', { 'squat': sets([60, 8]) }, { weight: 79.2 }),
  day('2026-12-01', { 'flat-db-press': sets([30, 5]) }),
];

describe('Wrapped stats', () => {
  const s = wrapStats(logs, { kind: 'month', year: 2026, month: 10 }, '2026-12-03');

  it('counts the month only', () => {
    expect(s.label).toBe('November 2026');
    expect(s.workouts).toBe(3);
    expect(s.sets).toBe(7);
    expect(s.days.length).toBe(30);
    expect(s.heat.length).toBe(30);
    expect(s.heat[1]).toBe(3);
    expect(s.volumeKg).toBe(22 * 10 + 22 * 8 + 50 * 10 + 50 * 10 + 55 * 8 + 40 * 12 + 60 * 8);
  });
  it('ranks lifts and muscles', () => {
    expect(s.top[0]).toEqual({ id: 'lat-pulldown', name: 'Lat pulldown', sets: 3 });
    expect(s.regions[0]?.region).toBe('Back');
    expect(s.topMuscles[0]).toBe('lats');
  });
  it('finds records against earlier months', () => {
    expect(s.prs.map((p) => p.id)).toEqual(['lat-pulldown', 'flat-db-press']); // heaviest first
    expect(s.heaviest?.set.w).toBe(60);
  });
  it('top lifts skip abs work that comes with every workout', () => {
    const withAbs = logs.map((l) => (l.date.startsWith('2026-11') ? { ...l, ex: { ...l.ex, 'cable-crunch': sets([20, 15], [20, 15], [20, 15], [20, 15]) } } : l));
    const t = wrapStats(withAbs, { kind: 'month', year: 2026, month: 10 }, '2026-12-03');
    expect(t.top.map((x) => x.id)).not.toContain('cable-crunch');
  });
  it('sums body numbers', () => {
    expect(s.avgSteps).toBe(9000);
    expect(s.weightStart).toBe(80);
    expect(s.weightEnd).toBe(79.2);
    expect(s.bestRun).toBe(3);
  });
  it('a year groups by month', () => {
    const y = wrapStats(logs, { kind: 'year', year: 2026 }, '2026-12-03');
    expect(y.heat[10]).toBe(3);
    expect(y.heat[9]).toBe(1);
    expect(y.workouts).toBe(5);
    expect(y.gymDays).toBeLessThanOrEqual(37); // counted from 28 Oct (first entry), not 1 Jan
  });
  it('an empty month is a ghost', () => {
    expect(wrapStats(logs, { kind: 'month', year: 2026, month: 5 }, '2026-12-03').archetype.title).toBe('The Ghost');
  });
});

describe('when Wrapped shows up', () => {
  it('end and start of months and years', () => {
    expect(wrappedDue('2026-11-29')).toEqual({ kind: 'month', year: 2026, month: 10 });
    expect(wrappedDue('2026-12-03')).toEqual({ kind: 'month', year: 2026, month: 10 });
    expect(wrappedDue('2026-12-15')).toBeNull();
    expect(wrappedDue('2026-12-31')).toEqual({ kind: 'year', year: 2026 });
    expect(wrappedDue('2027-01-05')).toEqual({ kind: 'year', year: 2026 });
  });
  it('lists periods with workouts', () => {
    expect(periodsWithData(logs).map((p) => (p.kind === 'year' ? `${p.year}` : `${p.year}-${p.month}`))).toEqual(['2026-11', '2026-10', '2026-9', '2026']);
  });
  it('volume comparisons', () => {
    expect(volumeCompare(42000)).toMatch(/elephants/);
    expect(volumeCompare(5000)).toMatch(/cars/);
  });
});
