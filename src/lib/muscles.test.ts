import { describe, expect, it } from 'vitest';
import { guessPreset, MUSCLES, PRESETS } from './muscles';
import { allExercises } from './program';

describe('muscle guesses for exercises people add', () => {
  const cases: [string, string][] = [
    ['Curl(ezy grip)', 'biceps'],
    ['EZ bar curl', 'biceps'],
    ['Wide grip pulldown', 'lats'],
    ['Close grip bench press', 'triceps'],
    ['Reverse grip curl', 'biceps'],
    ['Reverse curl', 'forearm-ext'],
    ['Wrist roller', 'forearm-flex'],
    ['Farmer walk', 'forearm-flex'],
    ['Hammer curl rope', 'brachialis'],
    ['Leg curl seated', 'hamstrings'],
    ['Angled leg press', 'quads'],
    ['Incline smith press', 'chest-upper'],
    ['Cable crossover', 'chest-lower'],
    ['Machine lateral raise', 'side-delts'],
    ['Reverse pec deck', 'rear-delts'],
    ['T-bar row', 'mid-back'],
    ['Hip thrust', 'glutes'],
    ['Hanging leg raise', 'abs-lower'],
    ['Russian twist', 'obliques'],
    ['Standing calf raise', 'calves'],
  ];
  for (const [name, key] of cases) it(`${name} → ${key}`, () => expect(guessPreset(name)).toBe(key));

  it('gives up on names it cannot read', () => expect(guessPreset('Zottman thing')).toBeNull());
});

describe('built-in exercises', () => {
  it('every built-in exercise has a main muscle', () => {
    const missing = allExercises().filter((e) => !e.id.startsWith('c-') && !MUSCLES[e.id]?.primary.length).map((e) => e.id);
    expect(missing).toEqual([]);
  });
  it('every preset names a main muscle', () => {
    for (const [k, v] of Object.entries(PRESETS)) expect(v.primary.length, k).toBeGreaterThan(0);
  });
});
