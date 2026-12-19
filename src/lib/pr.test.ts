import { describe, expect, it } from 'vitest';
import { prGain, prInfo } from './pr';

const S = (w: number | null, r: number) => ({ w, r });

describe('PR cards', () => {
  it('weighted lift: beats the best estimated 1RM', () => {
    const p = prInfo('flat-db-press', [S(22.5, 10), S(22.5, 8)], [{ date: '2026-12-01', sets: [S(20, 10)] }, { date: '2026-12-08', sets: [S(20, 12)] }]);
    expect(p?.kind).toBe('e1rm');
    expect(p?.set).toEqual(S(22.5, 10));
    expect(p?.prev.date).toBe('2026-12-08');
    expect(prGain(p!)).toBe('+2 kg');
  });
  it('no PR on a first session, a tie, or cardio', () => {
    expect(prInfo('flat-db-press', [S(20, 10)], [])).toBeNull();
    expect(prInfo('flat-db-press', [S(20, 10)], [{ date: '2026-12-01', sets: [S(20, 10)] }])).toBeNull();
    expect(prInfo('running', [{ w: null, r: 40, d: 8 }], [{ date: '2026-12-01', sets: [{ w: null, r: 30, d: 5 }] }])).toBeNull();
  });
  it('bodyweight: more reps than ever', () => {
    const p = prInfo('push-up', [S(null, 25), S(null, 20)], [{ date: '2026-12-01', sets: [S(null, 22)] }]);
    expect(p?.kind).toBe('reps');
    expect(prGain(p!)).toBe('+3 reps');
  });
  it('timed: longest hold', () => {
    const p = prInfo('plank', [S(null, 90)], [{ date: '2026-12-01', sets: [S(null, 75)] }]);
    expect(p?.kind).toBe('secs');
    expect(prGain(p!)).toBe('+15 sec');
  });
  it('weighted pull-ups compare by 1RM, not reps', () => {
    expect(prInfo('pull-up', [S(5, 6)], [{ date: '2026-12-01', sets: [S(null, 12)] }])).toBeNull();
  });
});
