import { describe, expect, it } from 'vitest';
import type { LogDay } from './types';
import { emptyLog } from './logs';
import { addDays } from './date';
import { setGoal, weeklyStreak, weekLine } from './weekly';
import { streakStats } from './streak';

// 2026-11-02 is a Monday.
const MON = '2026-11-02';
const trained = (d: string): LogDay => ({ ...emptyLog(d, 'CS-A'), ex: { 'db-curl': [{ w: 10, r: 10 }] } });
function logs(days: number[]): Map<string, LogDay> {
  const m = new Map<string, LogDay>();
  for (const n of days) m.set(addDays(MON, n), trained(addDays(MON, n)));
  return m;
}
/** n workouts (Mon…) in each of `weeks` consecutive weeks. */
const weeksOf = (perWeek: number[]) => logs(perWeek.flatMap((n, w) => Array.from({ length: n }, (_, i) => w * 7 + i)));

describe('weekly streak', () => {
  it('counts weeks that hit the goal', () => {
    const s = weeklyStreak(weeksOf([4, 4, 5]), addDays(MON, 20));
    expect(s.current).toBe(3);
    expect(s.weeks.map((w) => w.status)).toEqual(['hit', 'hit', 'hit']);
  });
  it('the current week is pending, not missed', () => {
    const s = weeklyStreak(weeksOf([4, 1]), addDays(MON, 9));
    expect(s.current).toBe(1);
    expect(s.thisWeek.status).toBe('pending');
    expect(s.daysLeft).toBe(5);
  });
  it('a missed week uses the starting freeze, the next one breaks the streak', () => {
    const s = weeklyStreak(weeksOf([4, 2, 4, 1, 4]), addDays(MON, 34));
    expect(s.weeks.map((w) => w.status)).toEqual(['hit', 'frozen', 'hit', 'missed', 'hit']);
    expect(s.current).toBe(1);
    expect(s.best).toBe(2);
  });
  it('earns a freeze every 4 weeks hit, holding at most 2', () => {
    const s = weeklyStreak(weeksOf([4, 4, 4, 4, 4, 4, 4, 4, 4]), addDays(MON, 62));
    expect(s.freezes).toBe(2);
    expect(s.weeks.filter((w) => w.earned)).toHaveLength(1);
    expect(s.towardFreeze).toBeNull();
  });
  it('a break lowers the goal; a full week away is neutral', () => {
    // Week 2: Mon-Wed away (3 days) → need ceil(4*4/7) = 3. Week 3 fully away.
    const pauses = [{ from: addDays(MON, 7), to: addDays(MON, 9), reason: 'travel' }, { from: addDays(MON, 14), to: addDays(MON, 20), reason: 'shaadi' }];
    const m = logs([0, 1, 2, 3, 10, 11, 12, 21, 22, 23, 24]);
    const s = weeklyStreak(m, addDays(MON, 27), [], pauses);
    expect(s.weeks.map((w) => [w.status, w.need])).toEqual([['hit', 4], ['hit', 3], ['paused', 0], ['hit', 4]]);
    expect(s.freezes).toBe(1);
    expect(s.current).toBe(3);
  });
  it('an open break ("still away") covers today', () => {
    const s = weeklyStreak(weeksOf([4]), addDays(MON, 10), [], [{ from: addDays(MON, 7), to: null, reason: 'sick' }]);
    expect(s.pause?.reason).toBe('sick');
    expect(s.thisWeek.status).toBe('paused');
    expect(weekLine(s)).toMatch(/break/);
  });
  it('a goal change only applies from that week on', () => {
    const goals = setGoal([{ week: MON, goal: 3 }], addDays(MON, 14), 5);
    const s = weeklyStreak(weeksOf([3, 3, 5]), addDays(MON, 20), goals);
    expect(s.weeks.map((w) => w.goal)).toEqual([3, 3, 5]);
    expect(s.current).toBe(3);
    expect(s.goal).toBe(5);
  });
  it('the first week only counts days from your first workout', () => {
    // Start on Friday (day 4): 3 of 7 days left → need ceil(4*3/7) = 2.
    const s = weeklyStreak(logs([4, 5, 7, 8, 9, 10]), addDays(MON, 13));
    expect(s.weeks[0]).toMatchObject({ need: 2, status: 'hit' });
    expect(s.current).toBe(2);
  });
  it('a break also protects the daily streak', () => {
    const m = logs([0, 1, 2]);
    const away = [{ from: addDays(MON, 3), to: addDays(MON, 12), reason: 'travel' }];
    const today = addDays(MON, 13);
    m.set(today, trained(today));
    expect(streakStats(m, today, away).current).toBe(4);
    expect(streakStats(m, today).current).toBe(1);
  });
});
