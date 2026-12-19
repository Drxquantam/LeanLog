import { describe, expect, it } from 'vitest';
import { allExercises } from './program';
import { GROUND, LEN, SCENES, bones, poseAt, sceneKeyFor, solve } from './poses';

describe('exercise animations', () => {
  it('every built-in exercise has its own movement', () => {
    const idle = allExercises().filter((e) => !e.id.startsWith('c-') && sceneKeyFor(e.id, e.name) === 'idle').map((e) => e.id);
    expect(idle).toEqual([]);
  });
  it('exercises people add get a movement from the name', () => {
    expect(sceneKeyFor('c-1', 'Curl(ezy grip)')).toBe('curl');
    expect(sceneKeyFor('c-2', 'Treadmill jog')).toBe('run');
    expect(sceneKeyFor('c-3', 'Archer push-up')).toBe('push-up');
    expect(sceneKeyFor('c-4', 'Mystery move', 'lats')).toBe('pulldown');
    expect(sceneKeyFor('c-5', 'Mystery move')).toBe('idle');
  });
  it('IK reaches a target in range', () => {
    const [u, l] = solve([0, 0], [10, 15], LEN.upper, LEN.fore, -1);
    const e = [Math.sin((u * Math.PI) / 180) * LEN.upper, Math.cos((u * Math.PI) / 180) * LEN.upper];
    const h = [e[0]! + Math.sin((l * Math.PI) / 180) * LEN.fore, e[1]! + Math.cos((l * Math.PI) / 180) * LEN.fore];
    expect(h[0]).toBeCloseTo(10, 3);
    expect(h[1]).toBeCloseTo(15, 3);
  });
  it('feet planted on the floor stay there through a squat', () => {
    for (const t of [0, 0.7, 1.4, 2.1]) {
      const b = bones(poseAt(SCENES.squat!, t), 'side');
      expect(Math.abs(b.legN[2][1] - GROUND)).toBeLessThan(0.2);
    }
  });
  it('every scene stays inside the frame', () => {
    for (const [k, s] of Object.entries(SCENES)) {
      for (let i = 0; i < 8; i++) {
        const b = bones(poseAt(s, (s.dur * i) / 8), s.view);
        for (const p of [b.head, ...b.armN, ...b.armF, ...b.legN, ...b.legF]) {
          expect(p[0], k).toBeGreaterThan(-4);
          expect(p[0], k).toBeLessThan(104);
          expect(p[1], k).toBeGreaterThan(-4);
          expect(p[1], k).toBeLessThan(104);
        }
      }
    }
  });
});

describe('3D figure', () => {
  it('maps every scene to 17 joints with real width, and finite props', async () => {
    const { frame3D } = await import('./render3d');
    for (const [k, s] of Object.entries(SCENES)) {
      const f = frame3D(k, s, poseAt(s, s.dur * 0.3));
      expect(f.J, k).toHaveLength(17);
      for (const j of f.J) for (const n of j) expect(Number.isFinite(n), k).toBe(true);
      expect(f.caps.length, k).toBeLessThanOrEqual(8);
      expect(f.cyls.length, k).toBeLessThanOrEqual(8);
    }
    const curl = frame3D('curl', SCENES.curl!, SCENES.curl!.frames[0]!);
    // Shoulders sit apart, so overhead arms go beside the head, not through it.
    expect(Math.abs(curl.J[3]![2] - curl.J[6]![2])).toBeGreaterThan(12);
  });
});

describe('3D figure and equipment', () => {
  it('no body part passes through a bench, seat or bar in any exercise', async () => {
    const { kitOverlap } = await import('./render3d');
    for (const [k, s] of Object.entries(SCENES)) {
      const o = kitOverlap(k, s);
      expect(o.depth, `${k}: ${o.part} sinks ${o.depth.toFixed(1)} into the equipment`).toBeLessThan(0.8);
    }
  });
});
