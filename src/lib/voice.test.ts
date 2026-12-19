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

describe('exercises outside the plan', () => {
  const legs = day('LT-B');
  const library = Object.values(EXERCISES).map((e) => ({ id: e.id, name: e.name }));
  it('a library exercise not in today goes to that exercise, not the one on screen', () => {
    expect(parseCommand('leg curl 30 kg 12 reps', legs, library)).toEqual(set(30, 12, 'leg-curl'));
    expect(parseCommand('lat pulldown 45 kilo 10', legs, library)).toEqual(set(45, 10, 'lat-pulldown'));
  });
  it('a full library name beats a shared word in today’s plan', () => {
    const chestDay = day('CS-A'); // has Hanging leg raise in the abs block
    expect(parseCommand('leg curl 30 kg 12 reps', chestDay, library)).toEqual(set(30, 12, 'leg-curl'));
  });
  it("today's exercises win over the library", () => {
    expect(parseCommand('seated calf 40 kg 15', legs, library)).toEqual(set(40, 15, 'seated-calf-raise'));
  });
  it('an unknown name is reported instead of silently using the current exercise', () => {
    expect(parseCommand('cable kickback 10 kg 12 reps', legs, library)).toEqual({ ...set(10, 12), unnamed: 'cable kickback' });
    expect(parseCommand('20 kg 10 reps', legs, library)).toEqual(set(20, 10));
    expect(parseCommand('teesra set bees kilo pe dus reps', legs, library)).toEqual(set(20, 10));
  });
});

describe('names heard slightly differently', () => {
  const lib = Object.values(EXERCISES).map((e) => ({ id: e.id, name: e.name }));
  const legsB = day('LT-B');
  const legsA = day('LT-A');
  it('"pushdown" misheard as "quote down" goes to that day\'s pushdown', () => {
    expect(parseCommand('quote down 20 kg 12 reps', legsB, lib)).toMatchObject({ kind: 'set', exerciseId: 'triceps-pushdown', w: 20, r: 12 });
    expect(parseCommand('tricep quote down 20 kg 12 reps', legsB, lib)).toMatchObject({ exerciseId: 'triceps-pushdown' });
    expect(parseCommand('quote down 20 kg 12 reps', legsA, lib)).toMatchObject({ exerciseId: 'rope-pushdown' });
    expect(parseCommand('pushdown 20 kg 12 reps', legsA, lib)).toMatchObject({ exerciseId: 'rope-pushdown' });
  });
  it('plurals and -ed endings still match', () => {
    expect(parseCommand('skull crushers 15 kg 10 reps', legsB, lib)).toMatchObject({ exerciseId: 'skull-crusher', w: 15, r: 10 });
    expect(parseCommand('leg extensions 40 kg 12 reps', legsB, lib)).toMatchObject({ exerciseId: 'leg-extension' });
  });
  it('a name inside one of today\'s exercises picks today\'s, not the library one', () => {
    const today = [...legsB.filter((e) => e.id !== 'leg-press'), { id: 'c-angled', name: 'Angled leg press' }];
    expect(parseCommand('angled leg press 30 kg 10 reps', today, lib)).toMatchObject({ exerciseId: 'c-angled', w: 30, r: 10 });
    expect(parseCommand('angle leg press 30 kg 10 reps', today, lib)).toMatchObject({ exerciseId: 'c-angled' });
    expect(parseCommand('leg press 30 kg 10 reps', today, lib)).toMatchObject({ exerciseId: 'c-angled' });
    expect(parseCommand('angled leg press 30 kg 10 reps', legsB, lib)).toMatchObject({ exerciseId: 'leg-press' });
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
  it('PR, rep range and progress chart questions', () => {
    const ask = (what: string, exerciseId: string | null) => ({ kind: 'ask', what, exerciseId });
    expect(parseCommand("what's my flat press PR", chest)).toEqual(ask('pr', 'flat-db-press'));
    expect(parseCommand('flat press PR', chest)).toEqual(ask('pr', 'flat-db-press'));
    expect(parseCommand('what is my best on incline press', chest)).toEqual(ask('pr', 'incline-db-press'));
    expect(parseCommand('lat pulldown ka sabse zyada kya hai', back)).toEqual(ask('pr', 'lat-pulldown'));
    expect(parseCommand('personal record', chest)).toEqual(ask('pr', null));
    expect(parseCommand('what was the rep range for this last time', chest)).toEqual(ask('reps', null));
    expect(parseCommand('lat pulldown pe kitne reps kiye the', back)).toEqual(ask('reps', 'lat-pulldown'));
    expect(parseCommand('how many reps did I do on flat press', chest)).toEqual(ask('reps', 'flat-db-press'));
    expect(parseCommand('show progress of this exercise', chest)).toEqual(ask('chart', null));
    expect(parseCommand('show flat press progress', chest)).toEqual(ask('chart', 'flat-db-press'));
    expect(parseCommand('lat pulldown ka graph dikhao', back)).toEqual(ask('chart', 'lat-pulldown'));
    expect(parseCommand('flat press progress', chest)).toEqual(ask('progress', 'flat-db-press'));
    expect(parseCommand('how is my incline press going', chest)).toEqual(ask('progress', 'incline-db-press'));
  });
  it('logging with numbers is still logging', () => {
    expect(parseCommand('flat press 30 kg 8 reps', chest)).toEqual(set(30, 8, 'flat-db-press'));
    expect(parseCommand('20 kg max reps 12', chest).kind).toBe('set');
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

describe('cardio by voice', () => {
  it('reads minutes and km', async () => {
    const { cardioNumbers } = await import('./voice');
    expect(cardioNumbers('running 30 minutes 5 km')).toEqual({ min: 30, km: 5 });
    expect(cardioNumbers('5 kilometre 28 min')).toEqual({ min: 28, km: 5 });
    expect(cardioNumbers('running 25')).toEqual({ min: 25, km: null });
    expect(cardioNumbers('aadha ghanta running')).toEqual({ min: 30, km: null });
    expect(cardioNumbers('cycling ek ghanta 20 km')).toEqual({ min: 60, km: 20 });
    expect(cardioNumbers('running 5km 30min')).toEqual({ min: 30, km: 5 });
  });
});
