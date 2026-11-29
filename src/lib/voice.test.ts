import { describe, expect, it } from 'vitest';
import { bestCommand, normalize, numberize, parseCommand, suspicious } from './voice';
import { EXERCISES, allPrescriptions } from './program';

const day = (t: Parameters<typeof allPrescriptions>[0]) => allPrescriptions(t).map((p) => ({ id: p.exerciseId, name: EXERCISES[p.exerciseId]?.name ?? p.exerciseId }));
const chest = day('CS-A');
const back = day('BB-A');
const set = (w: number | null, r: number | null, exerciseId: string | null = null) => ({ kind: 'set', exerciseId, w, r });

describe('numbers', () => {
  it('reads digits, English, Hindi and Devanagari', () => {
    expect(numberize(normalize('twenty two point five'))).toEqual([22.5]);
    expect(numberize(normalize('saade saat'))).toEqual([7.5]);
    expect(numberize(normalize('dhai'))).toEqual([2.5]);
    expect(numberize(normalize('paune bees'))).toEqual([19.75]);
    expect(numberize(normalize('बीस किलो'))).toEqual([20, 'किलो']);
    expect(numberize(normalize('eight thousand five hundred'))).toEqual([8500]);
    expect(numberize(normalize('aath hazaar'))).toEqual([8000]);
    expect(numberize(normalize('twelve and a half'))).toEqual([12.5]);
    expect(numberize(normalize('8,500'))).toEqual([8500]);
  });
});

describe('logging a set', () => {
  it('weight and reps in many shapes', () => {
    expect(parseCommand('20 kg 10 reps', chest)).toEqual(set(20, 10));
    expect(parseCommand('bees kilo dus reps', chest)).toEqual(set(20, 10));
    expect(parseCommand('20 into 10', chest)).toEqual(set(20, 10));
    expect(parseCommand('20x10', chest)).toEqual(set(20, 10));
    expect(parseCommand('22.5 kilo 8 baar', chest)).toEqual(set(22.5, 8));
    expect(parseCommand('weight 20 reps 12', chest)).toEqual(set(20, 12));
    expect(parseCommand('saade saat kilo barah reps', chest)).toEqual(set(7.5, 12));
    expect(parseCommand('बीस किलो दस बार', chest)).toEqual(set(20, 10));
    expect(parseCommand('20 10', chest)).toEqual(set(20, 10));
  });
  it('names the exercise when said', () => {
    expect(parseCommand('incline press 16 kg 12 reps', chest)).toEqual(set(16, 12, 'incline-db-press'));
    expect(parseCommand('flat bench bees kilo dus', chest)).toEqual(set(20, 10, 'flat-db-press'));
    expect(parseCommand('lateral 8 kilo 15', chest)).toEqual(set(8, 15, 'lateral-raise'));
    expect(parseCommand('hammer curl 12 kg 12 reps', back)).toEqual(set(12, 12, 'hammer-curl'));
    expect(parseCommand('one arm row 20 kg 10', back)).toEqual(set(20, 10, 'one-arm-db-row'));
    expect(parseCommand('lat pulldown 45 kg 10 reps', back)).toEqual(set(45, 10, 'lat-pulldown'));
  });
  it('half-heard sets', () => {
    expect(parseCommand('20 kilo', chest)).toEqual(set(20, null));
    expect(parseCommand('12 reps', chest)).toEqual(set(null, 12));
    expect(parseCommand('12', chest)).toEqual({ ...set(null, null), bare: 12 });
  });
});

describe('other commands', () => {
  it('undo, same, next, finish', () => {
    expect(parseCommand('undo', chest).kind).toBe('undo');
    expect(parseCommand('galat hai', chest).kind).toBe('undo');
    expect(parseCommand('same as last', chest)).toEqual({ kind: 'same', exerciseId: null });
    expect(parseCommand('wahi phir se', chest).kind).toBe('same');
    expect(parseCommand('next exercise', chest).kind).toBe('next');
    expect(parseCommand('agla', chest).kind).toBe('next');
    expect(parseCommand('workout khatam', chest).kind).toBe('finish');
  });
  it('edits the last set', () => {
    expect(parseCommand('change last set to 12 reps', chest)).toEqual({ kind: 'edit', w: null, r: 12 });
    expect(parseCommand('nahi 22.5 kg', chest)).toEqual({ kind: 'edit', w: 22.5, r: null });
  });
  it('questions', () => {
    expect(parseCommand('what was my last weight on flat press?', chest)).toEqual({ kind: 'ask', what: 'last', exerciseId: 'flat-db-press' });
    expect(parseCommand('incline press progress kya hai', chest)).toEqual({ kind: 'ask', what: 'progress', exerciseId: 'incline-db-press' });
    expect(parseCommand('kitne sets baaki hai', chest)).toEqual({ kind: 'ask', what: 'left', exerciseId: null });
  });
  it('daily numbers', () => {
    expect(parseCommand('steps 8500', chest)).toEqual({ kind: 'daily', field: 'steps', value: 8500 });
    expect(parseCommand('aaj 2200 calories', chest)).toEqual({ kind: 'daily', field: 'cal', value: 2200 });
    expect(parseCommand('protein 150 gram', chest)).toEqual({ kind: 'daily', field: 'protein', value: 150 });
    expect(parseCommand('aaj ka weight 92.4', chest)).toEqual({ kind: 'daily', field: 'weight', value: 92.4 });
  });
  it('nonsense is unknown', () => {
    expect(parseCommand('la la la', chest).kind).toBe('unknown');
  });
});

describe('alternatives and safety', () => {
  it('picks the alternative that parses into a full set', () => {
    const r = bestCommand(["B's kilo the reps", 'bees kilo dus reps', '20 kilo'], chest);
    expect(r.heard).toBe('bees kilo dus reps');
    expect(r.command).toEqual(set(20, 10));
  });
  it('flags numbers far from history', () => {
    expect(suspicious(120, 10, 20)).toBe('120 kg');
    expect(suspicious(22.5, 10, 20)).toBeNull();
    expect(suspicious(20, 100, 20)).toBe('100 reps');
    expect(suspicious(20, 10, null)).toBeNull();
  });
});
