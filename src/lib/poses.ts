import type { Muscle } from './muscles';

/**
 * A tiny 2D figure engine for exercise demos. A figure is a skeleton (hip → torso → head, two arms,
 * two legs) posed by keyframes. Limbs are given either as absolute angles or as a target point for the
 * hand/foot (solved with 2-bone IK), so hands stay on the bar and feet stay on the floor.
 *
 * Angles: degrees from straight down, increasing toward the front (the figure faces +x).
 * 0 = down, 90 = forward, 180 = up, -90 = backward. Torso `t`: 0 = upright, + leans forward, − leans back.
 */

export type V = [number, number];
export type Limb = [number, number] | { to: V; bend?: 1 | -1 };

export interface Pose {
  x: number;
  y: number;
  t: number;
  aN: Limb;
  aF?: Limb;
  lN: Limb;
  lF?: Limb;
}

export type Prop = 'db' | 'bar' | 'rope' | null;

export interface Scene {
  view: 'side' | 'front';
  frames: Pose[];
  /** Seconds for one full cycle. */
  dur: number;
  /** pingpong: A→B→A. loop: A→B→C→…→A. */
  mode?: 'pingpong' | 'loop';
  prop?: Prop;
  /** Cable anchor: a line runs from it to the hands. */
  cable?: V;
  /** Static scenery (benches, bars, seats) as SVG paths. */
  scenery?: string[];
  /** Hold on each keyframe for this fraction of its segment (0-0.4). */
  hold?: number;
}

export const LEN = { torso: 30, neck: 3, head: 5.6, upper: 14, fore: 13, thigh: 18.5, shin: 18 };
export const GROUND = 96;

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
export const dir = (a: number): V => [Math.sin(rad(a)), Math.cos(rad(a))];
const add = (p: V, d: V, k: number): V => [p[0] + d[0] * k, p[1] + d[1] * k];

/** Two-bone IK: angles of upper and lower segment so the end reaches `to` (or as close as it can). */
export function solve(root: V, to: V, a: number, b: number, bend: 1 | -1): [number, number] {
  const dx = to[0] - root[0], dy = to[1] - root[1];
  const d = Math.max(0.01, Math.min(Math.hypot(dx, dy), a + b - 0.001));
  const phi = deg(Math.atan2(dx, dy));
  const cos = (a * a + d * d - b * b) / (2 * a * d);
  const alpha = deg(Math.acos(Math.max(-1, Math.min(1, cos))));
  const upper = phi + bend * alpha;
  const e = add(root, dir(upper), a);
  const lower = deg(Math.atan2(to[0] - e[0], to[1] - e[1]));
  return [upper, lower];
}

/* ---- Interpolation ---- */

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

function lerpLimb(a: Limb, b: Limb, k: number): Limb {
  if (Array.isArray(a) && Array.isArray(b)) return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  if (!Array.isArray(a) && !Array.isArray(b)) return { to: [lerp(a.to[0], b.to[0], k), lerp(a.to[1], b.to[1], k)], bend: a.bend };
  return k < 0.5 ? a : b;
}

function lerpPose(a: Pose, b: Pose, k: number): Pose {
  return {
    x: lerp(a.x, b.x, k),
    y: lerp(a.y, b.y, k),
    t: lerp(a.t, b.t, k),
    aN: lerpLimb(a.aN, b.aN, k),
    aF: lerpLimb(a.aF ?? a.aN, b.aF ?? b.aN, k),
    lN: lerpLimb(a.lN, b.lN, k),
    lF: lerpLimb(a.lF ?? a.lN, b.lF ?? b.lN, k),
  };
}

/** The pose at time `sec`. */
export function poseAt(s: Scene, sec: number): Pose {
  const f = s.frames;
  if (f.length === 1) return f[0]!;
  const p = (((sec / s.dur) % 1) + 1) % 1;
  const seq = s.mode === 'loop' ? [...f, f[0]!] : [...f, ...f.slice(0, -1).reverse()];
  const n = seq.length - 1;
  const x = p * n;
  const i = Math.min(n - 1, Math.floor(x));
  let k = x - i;
  const hold = s.hold ?? 0.12;
  k = Math.max(0, Math.min(1, (k - hold / 2) / (1 - hold)));
  return lerpPose(seq[i]!, seq[i + 1]!, s.mode === 'loop' ? k : ease(k));
}

/* ---- Skeleton ---- */

export interface Bones {
  hip: V;
  shoulder: V;
  head: V;
  /** [shoulder/hip, elbow/knee, hand/foot] for near and far limbs. */
  armN: [V, V, V];
  armF: [V, V, V];
  legN: [V, V, V];
  legF: [V, V, V];
}

const HALF_SH = 7.5;
const HALF_HIP = 4.5;

export function bones(p: Pose, view: 'side' | 'front'): Bones {
  const hip: V = [p.x, p.y];
  const up: V = [Math.sin(rad(p.t)), -Math.cos(rad(p.t))];
  const shoulder = add(hip, up, LEN.torso);
  const head = add(shoulder, up, LEN.neck + LEN.head);
  const side = view === 'front';
  // Front view: near limbs on the viewer's right (+x), far limbs mirrored to the left.
  const sh = (s: 1 | -1): V => (side ? [shoulder[0] + s * HALF_SH, shoulder[1]] : shoulder);
  const hp = (s: 1 | -1): V => (side ? [hip[0] + s * HALF_HIP, hip[1]] : hip);
  const limb = (root: V, l: Limb, a: number, b: number, s: 1 | -1, bendDefault: 1 | -1): [V, V, V] => {
    let ang: [number, number];
    if (Array.isArray(l)) ang = l;
    else {
      // Front view: targets are written for the near (right) side; the far side solves the same
      // limb from the mirrored root and is drawn mirrored.
      const from: V = side && s === -1 ? [2 * p.x - root[0], root[1]] : root;
      ang = solve(from, l.to, a, b, l.bend ?? bendDefault);
    }
    const m = side ? s : 1;
    const d1: V = [dir(ang[0])[0] * m, dir(ang[0])[1]];
    const d2: V = [dir(ang[1])[0] * m, dir(ang[1])[1]];
    const j = add(root, d1, a);
    return [root, j, add(j, d2, b)];
  };
  return {
    hip, shoulder, head,
    armN: limb(sh(1), p.aN, LEN.upper, LEN.fore, 1, -1),
    armF: limb(sh(-1), p.aF ?? p.aN, LEN.upper, LEN.fore, -1, -1),
    legN: limb(hp(1), p.lN, LEN.thigh, LEN.shin, 1, 1),
    legF: limb(hp(-1), p.lF ?? p.lN, LEN.thigh, LEN.shin, -1, 1),
  };
}

/* ---- Scenes ---- */

const STAND: Pose = { x: 50, y: GROUND - 36.5, t: 0, aN: [4, 4], lN: [0, 0] };
const st = (o: Partial<Pose>): Pose => ({ ...STAND, ...o });
const floor = (x: number): Limb => ({ to: [x, GROUND], bend: 1 });

// Seat at hip height 74 (thigh forward, shin down to the floor).
const SEAT_Y = 76;
const seated = (o: Partial<Pose>): Pose => ({ x: 44, y: SEAT_Y, t: 0, aN: [4, 4], lN: { to: [64, GROUND], bend: 1 }, ...o });
/* Benches and seats are placed from the body, so nothing passes through it in 3D:
 * a seat top sits just under the pelvis, a backrest just behind the back at the same lean. */
const PELVIS = 4.9; // pelvis depth below the hip joint
const BACK = 5.0; // back surface behind the spine
const f1 = (n: number) => Math.round(n * 10) / 10;
/** Seat under a hip at (x, y): top at the pelvis, from a bit behind the hip to a bit in front. */
function seatAt(x: number, y: number, back = 8, front = 6): string {
  const top = f1(y + PELVIS);
  return `M${f1(x - back)} ${top} h${back + front} v3 h${-(back + front)} z M${f1(x - back + 3)} ${f1(top + 3)} v${f1(GROUND - top - 3)} M${f1(x + front - 3)} ${f1(top + 3)} v${f1(GROUND - top - 3)}`;
}
/** Backrest behind a torso leaning at `t` degrees (− = back) from a hip at (x, y). */
function backrestAt(x: number, y: number, t: number, len = 31): string {
  const a = (t * Math.PI) / 180;
  const up: V = [Math.sin(a), -Math.cos(a)];
  const bk: V = [up[1], -up[0]];
  const pt = (u: number, b: number): string => `${f1(x + up[0] * u + bk[0] * b)} ${f1(y + up[1] * u + bk[1] * b)}`;
  return `M${pt(1, BACK)} L${pt(len, BACK)} L${pt(len, BACK + 2.8)} L${pt(1, BACK + 2.8)} z`;
}
/** A bench under a body lying flat on its back (t = −90) with the hip at (x, y), head toward −x. */
function benchUnder(x: number, y: number, headRoom = 40, legRoom = 3): string {
  const top = f1(y + BACK);
  const x0 = f1(x - headRoom), w = headRoom + legRoom;
  return `M${x0} ${top} h${w} v3.5 h${-w} z M${f1(x0 + 5)} ${f1(top + 3.5)} v${f1(GROUND - top - 3.5)} M${f1(x0 + w - 5)} ${f1(top + 3.5)} v${f1(GROUND - top - 3.5)}`;
}
const SEAT = seatAt(44, 76);
const BACKREST = backrestAt(44, 76, 0, 33);
const FLAT_BENCH = benchUnder(60, 71);
const PULLUP_BAR = 'M18 6 h64 v2.4 h-64 z';
const DIP_BARS = 'M36 56 h28 v2.4 h-28 z M38 58.4 v37.6 M62 58.4 v37.6';
// Lying face down: the chest is the low side.
const PRONE_BENCH = 'M28 76 h50 v3.5 h-50 z M34 79.5 v16.5 M72 79.5 v16.5';

export const SCENES: Record<string, Scene> = {
  idle: { view: 'side', dur: 4, frames: [st({ aN: [4, 4] }), st({ y: STAND.y - 0.6, aN: [6, 8] })] },

  curl: { view: 'side', dur: 2.4, prop: 'db', frames: [st({ aN: [6, 10] }), st({ aN: [10, 155] })] },
  'curl-bar': { view: 'side', dur: 2.4, prop: 'bar', frames: [st({ aN: [6, 10] }), st({ aN: [10, 155] })] },
  'curl-incline': {
    view: 'side', dur: 2.6, prop: 'db', scenery: [backrestAt(44, 75, -35), seatAt(44, 75)],
    frames: [seated({ x: 44, y: 75, t: -35, aN: [-12, -10] }), seated({ x: 44, y: 75, t: -35, aN: [-12, 130] })],
  },
  'curl-cable': { view: 'side', dur: 2.4, prop: 'bar', cable: [62, GROUND - 2], frames: [st({ aN: [6, 14] }), st({ aN: [10, 155] })] },
  'wrist-curl': {
    view: 'side', dur: 1.6, prop: 'db', scenery: [SEAT],
    frames: [seated({ t: 22, aN: [28, 78] }), seated({ t: 22, aN: [28, 104] })],
  },
  pushdown: { view: 'side', dur: 2.2, prop: 'rope', cable: [66, 6], frames: [st({ t: 8, aN: [8, 150] }), st({ t: 8, aN: [10, 16] })] },
  'overhead-ext': { view: 'side', dur: 2.6, prop: 'db', frames: [st({ aN: [178, -30] }), st({ aN: [178, 178] })] },
  'skull-crusher': {
    view: 'side', dur: 2.6, prop: 'bar', scenery: [FLAT_BENCH],
    frames: [{ x: 60, y: 71, t: -90, aN: [195, -70], lN: { to: [80, GROUND], bend: 1 } }, { x: 60, y: 71, t: -90, aN: [180, 180], lN: { to: [80, GROUND], bend: 1 } }],
  },
  dips: {
    view: 'side', dur: 2.4, scenery: [DIP_BARS],
    frames: [
      { x: 50, y: 64, t: 12, aN: { to: [52, 56], bend: -1 }, lN: [-10, -70] },
      { x: 50, y: 52, t: 4, aN: { to: [52, 56], bend: -1 }, lN: [-6, -50] },
    ],
  },

  'press-flat': {
    view: 'side', dur: 2.4, prop: 'db', scenery: [FLAT_BENCH],
    frames: [
      { x: 60, y: 71, t: -90, aN: [28, 178], lN: { to: [80, GROUND], bend: 1 } },
      { x: 60, y: 71, t: -90, aN: [180, 180], lN: { to: [80, GROUND], bend: 1 } },
    ],
  },
  'press-incline': {
    view: 'side', dur: 2.4, prop: 'db', scenery: [backrestAt(44, 75, -58), seatAt(44, 75)],
    frames: [seated({ x: 44, y: 75, t: -58, aN: [24, 172] }), seated({ x: 44, y: 75, t: -58, aN: [160, 162] })],
  },
  fly: {
    view: 'side', dur: 2.8, prop: 'db', scenery: [FLAT_BENCH],
    frames: [
      { x: 60, y: 71, t: -90, aN: [70, 92], lN: { to: [80, GROUND], bend: 1 } },
      { x: 60, y: 71, t: -90, aN: [178, 180], lN: { to: [80, GROUND], bend: 1 } },
    ],
  },
  'cable-fly': {
    view: 'front', dur: 2.8, prop: 'bar', cable: [96, 18],
    frames: [st({ aN: [110, 100], lN: [4, 2] }), st({ aN: [-20, -30], lN: [4, 2] })],
  },
  'shoulder-press': {
    view: 'side', dur: 2.4, prop: 'db', scenery: [SEAT, BACKREST],
    frames: [seated({ aN: [24, 175] }), seated({ aN: [176, 178] })],
  },
  'lateral-raise': { view: 'front', dur: 2.6, prop: 'db', frames: [st({ aN: [10, 8], lN: [3, 3] }), st({ aN: [86, 80], lN: [3, 3] })] },
  'front-raise': { view: 'side', dur: 2.6, prop: 'db', frames: [st({ aN: [6, 6] }), st({ aN: [92, 96] })] },
  'rear-fly': {
    view: 'side', dur: 2.6, prop: 'db',
    frames: [st({ x: 46, t: 70, y: 62, aN: [80, 80], lN: [-8, 6] }), st({ x: 46, t: 70, y: 62, aN: [-10, -20], lN: [-8, 6] })],
  },
  'face-pull': {
    view: 'side', dur: 2.4, prop: 'rope', cable: [96, 26],
    frames: [st({ t: -6, aN: [96, 96] }), st({ t: -6, aN: [-60, 150] })],
  },

  pulldown: {
    view: 'front', dur: 2.6, prop: 'bar', cable: [50, 0],
    frames: [st({ aN: [158, 172], lN: [6, 2] }), st({ aN: [40, 170], lN: [6, 2] })],
  },
  'straight-pulldown': {
    view: 'side', dur: 2.6, prop: 'bar', cable: [74, 4],
    frames: [st({ t: 24, x: 46, aN: [150, 150], lN: [-10, 4] }), st({ t: 24, x: 46, aN: [6, 6], lN: [-10, 4] })],
  },
  'pull-up': {
    view: 'front', dur: 2.6, prop: null, scenery: [PULLUP_BAR],
    frames: [
      { x: 50, y: 66, t: 0, aN: { to: [62, 7], bend: -1 }, lN: [4, -8] },
      { x: 50, y: 54, t: 0, aN: { to: [62, 7], bend: -1 }, lN: [6, -14] },
    ],
  },
  'dead-hang': {
    view: 'front', dur: 4, prop: null, scenery: [PULLUP_BAR], hold: 0,
    frames: [{ x: 49, y: 66, t: -2, aN: { to: [60, 7], bend: -1 }, lN: [2, 0] }, { x: 51, y: 66, t: 2, aN: { to: [60, 7], bend: -1 }, lN: [4, 2] }],
  },
  'cable-row': {
    view: 'side', dur: 2.4, prop: 'bar', cable: [97, 80], scenery: [seatAt(34, 80, 14, 6)],
    frames: [
      { x: 34, y: 80, t: 14, aN: [94, 92], lN: { to: [66, 84], bend: 1 } },
      { x: 34, y: 80, t: -8, aN: [-50, 84], lN: { to: [66, 84], bend: 1 } },
    ],
  },
  'db-row': {
    view: 'side', dur: 2.4, prop: 'db', scenery: ['M54 70 h34 v3 h-34 z M58 73 v23 M84 73 v23'],
    frames: [
      { x: 42, y: 60, t: 74, aN: [2, 2], aF: { to: [74, 70], bend: -1 }, lN: floor(46), lF: floor(30) },
      { x: 42, y: 60, t: 74, aN: [-62, 8], aF: { to: [74, 70], bend: -1 }, lN: floor(46), lF: floor(30) },
    ],
  },
  'barbell-row': {
    view: 'side', dur: 2.2, prop: 'bar',
    frames: [st({ x: 46, y: 62, t: 62, aN: [2, 2], lN: floor(52) }), st({ x: 46, y: 62, t: 62, aN: [-58, 12], lN: floor(52) })],
  },

  squat: {
    view: 'side', dur: 2.8, prop: 'db',
    frames: [st({ aN: [40, 160], lN: floor(52) }), { x: 40, y: 75, t: 32, aN: [52, 168], lN: floor(52) }],
  },
  'bw-squat': {
    view: 'side', dur: 2.6,
    frames: [st({ aN: [4, 4], lN: floor(52) }), { x: 40, y: 75, t: 34, aN: [92, 92], lN: floor(52) }],
  },
  'leg-press': {
    view: 'side', dur: 2.6, scenery: [backrestAt(34, 77, -62), seatAt(34, 77, 6, 4), 'M66 30 l14 8 l-3 5 l-14 -8 z'],
    frames: [
      { x: 34, y: 77, t: -62, aN: [40, 60], lN: { to: [60, 46], bend: -1 } },
      { x: 34, y: 77, t: -62, aN: [40, 60], lN: { to: [70, 38], bend: -1 } },
    ],
  },
  lunge: {
    view: 'side', dur: 2.8, prop: 'db',
    frames: [
      st({ x: 48, y: 57, aN: [3, 3], lN: { to: [60, GROUND], bend: 1 }, lF: { to: [34, GROUND], bend: 1 } }),
      { x: 46, y: 72, t: 4, aN: [3, 3], lN: { to: [62, GROUND], bend: 1 }, lF: { to: [28, GROUND], bend: 1 } },
    ],
  },
  'split-squat': {
    view: 'side', dur: 2.8, prop: 'db', scenery: ['M4 75 h20 v4 h-20 z M10 79 v17'],
    frames: [
      { x: 46, y: 58, t: 4, aN: [3, 3], lN: { to: [60, GROUND], bend: 1 }, lF: { to: [25, 73.5], bend: 1 } },
      { x: 44, y: 72, t: 10, aN: [3, 3], lN: { to: [60, GROUND], bend: 1 }, lF: { to: [25, 73.5], bend: 1 } },
    ],
  },
  'leg-extension': {
    view: 'side', dur: 2.4, scenery: [SEAT, backrestAt(44, 76, -8, 33)],
    frames: [seated({ t: -8, aN: [10, 30], lN: [90, 8] }), seated({ t: -8, aN: [10, 30], lN: [90, 86] })],
  },
  'leg-curl': {
    view: 'side', dur: 2.4, scenery: [PRONE_BENCH],
    frames: [
      { x: 42, y: 71, t: 90, aN: [40, 90], lN: [-90, -92] },
      { x: 42, y: 71, t: 90, aN: [40, 90], lN: [-90, -200] },
    ],
  },
  rdl: {
    view: 'side', dur: 2.8, prop: 'bar',
    frames: [st({ aN: [4, 4], lN: floor(52) }), { x: 42, y: 61, t: 78, aN: [4, 4], lN: floor(52) }],
  },
  'hip-thrust': {
    view: 'side', dur: 2.4, prop: 'bar', scenery: ['M0 74.5 h21 v4 h-21 z M8 78.5 v17.5'],
    frames: [
      { x: 46, y: 84, t: -58, aN: [60, 96], lN: { to: [66, GROUND], bend: 1 } },
      { x: 50, y: 70, t: -88, aN: [60, 96], lN: { to: [66, GROUND], bend: 1 } },
    ],
  },
  'calf-raise': {
    view: 'side', dur: 1.8, prop: 'db',
    frames: [st({ aN: [3, 3], lN: floor(51) }), st({ y: STAND.y - 4, aN: [3, 3], lN: { to: [52, GROUND - 4], bend: 1 } })],
  },
  'seated-calf': {
    view: 'side', dur: 1.8, scenery: [SEAT],
    frames: [seated({ aN: [40, 80], lN: { to: [62, GROUND], bend: 1 } }), seated({ y: SEAT_Y, aN: [40, 80], lN: { to: [62, GROUND - 4], bend: 1 } })],
  },

  'leg-raise': {
    view: 'side', dur: 2.6, scenery: [PULLUP_BAR],
    frames: [
      { x: 50, y: 66, t: 0, aN: [180, 180], lN: [4, 0] },
      { x: 50, y: 66, t: -6, aN: [180, 180], lN: [96, 92] },
    ],
  },
  'cable-crunch': {
    view: 'side', dur: 2.4, prop: 'rope', cable: [62, 2],
    frames: [
      { x: 46, y: 76, t: 14, aN: [160, -20], lN: [0, -90] },
      { x: 46, y: 76, t: 82, aN: [100, -60], lN: [0, -90] },
    ],
  },
  plank: {
    view: 'side', dur: 3.2, hold: 0,
    frames: [
      { x: 44, y: 80, t: 98, aN: [0, 90], lN: { to: [12, GROUND], bend: 1 } },
      { x: 44, y: 79, t: 97, aN: [0, 90], lN: { to: [12, GROUND], bend: 1 } },
    ],
  },
  'push-up': {
    view: 'side', dur: 2.2,
    frames: [
      { x: 44, y: 74, t: 74, aN: { to: [77, GROUND], bend: -1 }, lN: { to: [10, GROUND], bend: 1 } },
      { x: 44, y: 84, t: 86, aN: { to: [77, GROUND], bend: -1 }, lN: { to: [10, GROUND], bend: 1 } },
    ],
  },
  burpee: {
    view: 'side', dur: 3, mode: 'loop', hold: 0.05,
    frames: [
      st({ aN: [6, 6], lN: floor(52) }),
      { x: 42, y: 78, t: 60, aN: { to: [62, GROUND], bend: -1 }, lN: floor(52) },
      { x: 44, y: 76, t: 78, aN: { to: [74, GROUND], bend: -1 }, lN: { to: [12, GROUND], bend: 1 } },
      { x: 42, y: 78, t: 60, aN: { to: [62, GROUND], bend: -1 }, lN: floor(52) },
      st({ y: STAND.y - 8, aN: [175, 178], lN: { to: [52, GROUND - 8], bend: 1 } }),
    ],
  },
  'farmer-walk': {
    view: 'side', dur: 1.4, mode: 'loop', prop: 'db', hold: 0,
    frames: [
      st({ aN: [2, 2], lN: [18, 4], lF: [-16, -24] }),
      st({ y: STAND.y - 1, aN: [2, 2], lN: [0, -6], lF: [0, 0] }),
      st({ aN: [2, 2], lN: [-16, -24], lF: [18, 4] }),
      st({ y: STAND.y - 1, aN: [2, 2], lN: [0, 0], lF: [0, -6] }),
    ],
  },

  run: {
    view: 'side', dur: 0.9, mode: 'loop', hold: 0,
    frames: [
      { x: 50, y: 58, t: 12, aN: [-40, 50], aF: [50, 130], lN: [38, -10], lF: [-30, -100] },
      { x: 50, y: 56, t: 12, aN: [0, 80], aF: [10, 90], lN: [10, -60], lF: [0, -10] },
      { x: 50, y: 58, t: 12, aN: [50, 130], aF: [-40, 50], lN: [-30, -100], lF: [38, -10] },
      { x: 50, y: 56, t: 12, aN: [10, 90], aF: [0, 80], lN: [0, -10], lF: [10, -60] },
    ],
  },
  cycle: {
    view: 'side', dur: 1.2, mode: 'loop', hold: 0, scenery: ['M35 64.9 h11 v2.4 h-11 z M41 67.3 L52 84 M52 84 L70 62 M66 52 l6 0', 'M22 88 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M23.6 88 a6.4 6.4 0 1 0 12.8 0 a6.4 6.4 0 1 0 -12.8 0 M70 88 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M71.6 88 a6.4 6.4 0 1 0 12.8 0 a6.4 6.4 0 1 0 -12.8 0'],
    frames: [0, 90, 180, 270].map((a) => ({
      x: 44, y: 60, t: 40, aN: { to: [70, 53], bend: -1 } as Limb,
      lN: { to: [52 + 7 * Math.sin(rad(a)), 84 + 7 * Math.cos(rad(a))], bend: 1 } as Limb,
      lF: { to: [52 - 7 * Math.sin(rad(a)), 84 - 7 * Math.cos(rad(a))], bend: 1 } as Limb,
    })),
  },
  rower: {
    view: 'side', dur: 2.4, mode: 'loop', hold: 0.05, scenery: ['M12 87.2 h76 v2.4 h-76 z', 'M80 70 l6 0 l0 16 l-6 0 z'],
    frames: [
      { x: 44, y: 82, t: 30, aN: [92, 92], lN: { to: [72, 84], bend: 1 } },
      { x: 26, y: 82, t: -24, aN: [-40, 80], lN: { to: [72, 84], bend: 1 } },
      { x: 30, y: 82, t: -20, aN: [90, 90], lN: { to: [72, 84], bend: 1 } },
    ],
  },
  skipping: {
    view: 'front', dur: 0.6, mode: 'loop', hold: 0,
    frames: [
      st({ aN: [30, 60], lN: [2, 2] }),
      st({ y: STAND.y - 4, aN: [34, 70], lN: { to: [55, GROUND - 4], bend: 1 } }),
      st({ aN: [30, 60], lN: [2, 2] }),
    ],
  },
};

/* ---- Which scene each exercise uses ---- */

const BY_ID: Record<string, string> = {
  'flat-db-press': 'press-flat', 'machine-or-flat-press': 'press-flat', 'incline-db-press': 'press-incline',
  'cable-fly': 'cable-fly', 'cable-crossover': 'cable-fly',
  'seated-db-shoulder-press': 'shoulder-press', 'arnold-press': 'shoulder-press',
  'lateral-raise': 'lateral-raise', 'rear-delt-fly': 'rear-fly', 'face-pull': 'face-pull',
  'lat-pulldown': 'pulldown', 'close-grip-pulldown': 'pulldown', 'assisted-pullup': 'pull-up', 'straight-arm-pulldown': 'straight-pulldown',
  'seated-cable-row': 'cable-row', 'one-arm-db-row': 'db-row', 'barbell-row': 'barbell-row',
  'db-curl': 'curl', 'hammer-curl': 'curl', 'reverse-curl': 'curl-bar', 'incline-db-curl': 'curl-incline', 'cable-curl': 'curl-cable',
  'wrist-curl': 'wrist-curl', 'reverse-wrist-curl': 'wrist-curl', 'farmers-carry': 'farmer-walk', 'dead-hang': 'dead-hang',
  'squat-or-leg-press': 'squat', 'leg-press': 'leg-press', 'romanian-deadlift': 'rdl', 'walking-lunge': 'lunge',
  'bulgarian-split-squat': 'split-squat', 'leg-curl': 'leg-curl', 'leg-extension': 'leg-extension', 'hip-thrust': 'hip-thrust',
  'standing-calf-raise': 'calf-raise', 'seated-calf-raise': 'seated-calf',
  'rope-pushdown': 'pushdown', 'triceps-pushdown': 'pushdown', 'overhead-db-extension': 'overhead-ext', 'skull-crusher': 'skull-crusher',
  'hanging-leg-raise': 'leg-raise', 'cable-crunch': 'cable-crunch', plank: 'plank',
  'push-up': 'push-up', 'pull-up': 'pull-up', 'chin-up': 'pull-up', dips: 'dips', 'bodyweight-squat': 'bw-squat', burpee: 'burpee',
  running: 'run', cycling: 'cycle', 'rowing-machine': 'rower', skipping: 'skipping',
};

/** For exercises people add: match the name to a movement. Order matters. */
const NAME_RULES: [RegExp, string][] = [
  [/\b(run|jog|sprint|treadmill)/, 'run'], [/cycl|bike|spin/, 'cycle'], [/rowing machine|rower|erg\b/, 'rower'], [/skip|jump ?rope/, 'skipping'],
  [/burpee/, 'burpee'], [/push ?up|press ?up/, 'push-up'], [/pull ?up|chin ?up|muscle ?up/, 'pull-up'], [/\bdips?\b/, 'dips'],
  [/plank|hollow/, 'plank'], [/leg raise|knee raise/, 'leg-raise'], [/crunch|sit ?up/, 'cable-crunch'], [/hang/, 'dead-hang'],
  [/wrist/, 'wrist-curl'], [/push ?down/, 'pushdown'], [/skull|lying (tricep|extension)/, 'skull-crusher'], [/overhead.*(ext|tricep)|french/, 'overhead-ext'],
  [/leg curl|hamstring curl/, 'leg-curl'], [/curl/, 'curl'], [/leg ext/, 'leg-extension'], [/leg press/, 'leg-press'],
  [/calf/, 'calf-raise'], [/hip thrust|bridge|glute/, 'hip-thrust'], [/rdl|romanian|stiff|deadlift|good ?morning/, 'rdl'],
  [/split squat|bulgarian/, 'split-squat'], [/lunge|step ?up/, 'lunge'], [/squat|hack/, 'squat'],
  [/lateral|side raise/, 'lateral-raise'], [/front raise/, 'front-raise'], [/rear delt|reverse fly|reverse pec/, 'rear-fly'], [/face ?pull/, 'face-pull'],
  [/fly|flye|crossover|pec deck/, 'fly'], [/incline.*press|incline bench/, 'press-incline'], [/shoulder press|overhead press|military|arnold|\bohp\b/, 'shoulder-press'],
  [/bench|chest press|floor press|press/, 'press-flat'], [/pulldown|pull down|lat pull/, 'pulldown'], [/row/, 'cable-row'],
  [/carry|farmer|walk/, 'farmer-walk'], [/shrug/, 'calf-raise'],
];

const BY_PRESET: Record<string, string> = {
  'chest-upper': 'press-incline', 'chest-mid': 'press-flat', 'chest-lower': 'cable-fly', 'front-delts': 'shoulder-press', 'side-delts': 'lateral-raise',
  'rear-delts': 'rear-fly', traps: 'barbell-row', lats: 'pulldown', 'mid-back': 'cable-row', 'lower-back': 'rdl', biceps: 'curl', brachialis: 'curl',
  triceps: 'pushdown', 'forearm-flex': 'wrist-curl', 'forearm-ext': 'wrist-curl', quads: 'squat', hamstrings: 'leg-curl', glutes: 'hip-thrust',
  adductors: 'split-squat', calves: 'calf-raise', 'abs-upper': 'cable-crunch', 'abs-lower': 'leg-raise', obliques: 'cable-crunch', cardio: 'run',
};

export function sceneKeyFor(id: string, name: string, preset?: string | null): string {
  if (BY_ID[id]) return BY_ID[id]!;
  const n = name.toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  for (const [re, key] of NAME_RULES) if (re.test(n)) return key;
  if (preset && BY_PRESET[preset]) return BY_PRESET[preset]!;
  return 'idle';
}

/** Which body segments carry the working muscles, so they can be tinted. */
export type Segment = 'torso' | 'upper' | 'fore' | 'thigh' | 'shin' | 'shoulder';
const SEG: Record<Muscle, Segment> = {
  chestUpper: 'torso', chestMid: 'torso', chestLower: 'torso', lats: 'torso', midBack: 'torso', traps: 'torso', lowerBack: 'torso',
  absUpper: 'torso', absLower: 'torso', obliques: 'torso',
  frontDelt: 'shoulder', sideDelt: 'shoulder', rearDelt: 'shoulder',
  biceps: 'upper', triceps: 'upper', brachialis: 'upper', forearmFlex: 'fore', forearmExt: 'fore',
  quads: 'thigh', hamstrings: 'thigh', glutes: 'thigh', adductors: 'thigh', calves: 'shin', soleus: 'shin',
};
export const segmentsOf = (muscles: Muscle[]) => new Set(muscles.map((m) => SEG[m]));
