import { useEffect, useMemo, useRef, useState } from 'react';
import { getExercise } from '../lib/program';
import { muscleOf } from '../lib/muscles';
import { GROUND, SCENES, bones, poseAt, sceneKeyFor, segmentsOf, type Bones, type Prop, type Scene, type V } from '../lib/poses';
import { draw3D, has3D, spinZoom, stillPose, stillURL, type Lit } from '../lib/render3d';

/* One shared clock for every figure on screen, paused when the tab is hidden. */
type Sub = (t: number) => void;
const subs = new Set<Sub>();
let raf = 0;
const loop = (now: number) => {
  for (const s of subs) s(now / 1000);
  raf = subs.size ? requestAnimationFrame(loop) : 0;
};
const subscribe = (s: Sub) => {
  subs.add(s);
  if (!raf) raf = requestAnimationFrame(loop);
  return () => { subs.delete(s); };
};

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const toLit = (seg: Set<string>): Lit => ({ torso: seg.has('torso'), shoulder: seg.has('shoulder'), upper: seg.has('upper'), fore: seg.has('fore'), thigh: seg.has('thigh'), shin: seg.has('shin') });

/**
 * How an exercise is done, with the working body parts glowing. 3D clay figure where WebGL works
 * (live in the exercise sheet, a rendered still on cards and lists), the flat SVG figure otherwise.
 */
export function ExerciseAnim({ exerciseId, className = '', label = true, live = false }: { exerciseId: string; className?: string; label?: boolean; live?: boolean }) {
  const ex = getExercise(exerciseId);
  const m = muscleOf(exerciseId);
  const key = sceneKeyFor(exerciseId, ex?.name ?? exerciseId, ex?.muscle);
  const seg = useMemo(() => segmentsOf(m.primary), [m.primary]);
  const lit3 = useMemo(() => toLit(seg), [seg]);
  const name = ex?.name ?? 'this exercise';
  const aria = label ? { role: 'img' as const, 'aria-label': `How to do ${name}` } : { 'aria-hidden': true as const };
  const [ok3d] = useState(() => has3D());
  if (!ok3d) return <FlatAnim exerciseId={exerciseId} sceneKey={key} lit={seg} className={className} aria={aria} still={!live} />;
  return live ? <Live3D sceneKey={key} lit={lit3} className={className} aria={aria} /> : <Still3D id={exerciseId} sceneKey={key} lit={lit3} className={className} aria={aria} />;
}

type Aria = { role: 'img'; 'aria-label': string } | { 'aria-hidden': true };

function useVisible<T extends Element>(ref: React.RefObject<T | null>, margin = '120px') {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setVisible(true); return; }
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return visible;
}

function Still3D({ id, sceneKey, lit, className, aria }: { id: string; sceneKey: string; lit: Lit; className: string; aria: Aria }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useVisible(ref);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!visible) return;
    // 2x the slot for crisp edges on phone screens; the list renders one per frame.
    const px = Math.min(256, Math.round((ref.current?.clientWidth || 60) * Math.min(2.5, window.devicePixelRatio || 1) * 1.15));
    return stillURL(id, sceneKey, lit, px, setUrl);
  }, [visible, id, sceneKey, lit]);
  return (
    <span ref={ref} className={`block ${className}`} {...aria}>
      {url && <img src={url} alt="" className="h-full w-full object-contain" draggable={false} />}
    </span>
  );
}

/**
 * Live view. Raymarching every frame is too heavy for cheap phones, so the movement is rendered once
 * into a strip of frames (a few per animation frame, coarse-to-fine so it plays right away) and then
 * played back with cross-fades. Pingpong moves bake only the way up and play it back in reverse.
 */
function Live3D({ sceneKey, lit, className, aria }: { sceneKey: string; lit: Lit; className: string; aria: Aria }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const visible = useVisible(ref, '0px');
  const frames = useRef<{ key: string; list: (HTMLCanvasElement | null)[] } | null>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const scene = SCENES[sceneKey] ?? SCENES.idle!;
    const px = Math.round(Math.min(360, (cv.clientWidth || 300) * Math.min(2, window.devicePixelRatio || 1)));
    if (cv.width !== px) { cv.width = px; cv.height = px; }
    const loop = scene.mode === 'loop';
    const N = loop ? 36 : 28;
    if (frames.current?.key !== sceneKey + px) frames.current = { key: sceneKey + px, list: Array.from({ length: N }, () => null) };
    const list = frames.current.list;
    const poseOf = (i: number) => poseAt(scene, loop ? (scene.dur * i) / N : (scene.dur / 2) * (i / (N - 1)));
    // Coarse-to-fine bake order: 0, N/2, N/4, 3N/4, …
    const order: number[] = [];
    for (let step = 1 << Math.ceil(Math.log2(N)); step >= 1; step >>= 1) for (let i = 0; i < N; i += step) if (!order.includes(i)) order.push(i);
    const g = cv.getContext('2d');
    if (!g) return;
    const still = stillPose(sceneKey);
    if (!list.some(Boolean)) draw3D(cv, sceneKey, still, lit, 0);
    if (reduced()) { draw3D(cv, sceneKey, still, lit, 0); return; }
    if (!visible) return;

    let next = 0;
    const nearest = (i: number) => {
      for (let d = 0; d < N; d++) {
        const a = list[(i + d) % N], b = list[(i - d + N) % N];
        if (a) return a;
        if (b) return b;
      }
      return null;
    };
    // Drag to spin: while the figure is turned it's drawn live at lower resolution, then it eases
    // back to the usual angle and the smooth baked playback takes over again.
    const spin = { yaw: 0, drag: false, x: 0, vel: 0, lowScale: 0.55 };
    const TAU = Math.PI * 2;
    const home = () => Math.round(spin.yaw / TAU) * TAU;
    const maxZoom = spinZoom(sceneKey);
    const low = document.createElement('canvas');
    const down = (e: PointerEvent) => { spin.drag = true; spin.x = e.clientX; spin.vel = 0; cv.setPointerCapture?.(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!spin.drag) return;
      const d = ((e.clientX - spin.x) / Math.max(1, cv.clientWidth)) * TAU * 0.8;
      spin.x = e.clientX;
      spin.yaw -= d;
      spin.vel = -d;
    };
    const up = () => { spin.drag = false; };
    cv.addEventListener('pointerdown', down);
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    const unsub = subscribe((now) => {
      if (!spin.drag) {
        // A little momentum, then glide home.
        spin.yaw += spin.vel;
        spin.vel *= 0.86;
        if (Math.abs(spin.vel) < 0.004) { spin.vel = 0; spin.yaw += (home() - spin.yaw) * 0.12; }
      }
      const off = Math.abs(spin.yaw - home());
      if (spin.drag || spin.vel !== 0 || off > 0.004) {
        const lp = Math.round(px * spin.lowScale);
        if (low.width !== lp) { low.width = lp; low.height = lp; }
        const zoom = 1 + (maxZoom - 1) * Math.min(1, Math.abs(Math.sin(Math.min(Math.PI / 2, off))) * 1.6);
        const t0 = performance.now();
        draw3D(low, sceneKey, poseAt(scene, now), lit, spin.yaw, zoom);
        // Keep live frames under ~30 ms on slow phones.
        if (performance.now() - t0 > 30 && spin.lowScale > 0.42) spin.lowScale -= 0.04;
        g.clearRect(0, 0, px, px);
        g.imageSmoothingQuality = 'high';
        g.drawImage(low, 0, 0, px, px);
        return;
      }
      spin.yaw = 0;
      // Bake within a small time budget per frame.
      const t0 = performance.now();
      while (next < order.length && performance.now() - t0 < 12) {
        const i = order[next++]!;
        if (list[i]) continue;
        const f = document.createElement('canvas');
        f.width = f.height = px;
        if (draw3D(f, sceneKey, poseOf(i), lit, 0)) list[i] = f;
      }
      const ph = ((now / scene.dur) % 1 + 1) % 1;
      const u = loop ? ph * N : (ph < 0.5 ? ph * 2 : (1 - ph) * 2) * (N - 1);
      const i0 = Math.floor(u) % N, i1 = (i0 + 1) % N, k = u - Math.floor(u);
      const a = list[i0] ?? nearest(i0);
      if (!a) return;
      const b = list[loop ? i1 : Math.min(N - 1, i0 + 1)];
      g.clearRect(0, 0, px, px);
      g.globalAlpha = 1;
      g.drawImage(a, 0, 0);
      if (b && b !== a && k > 0.02) { g.globalAlpha = k; g.drawImage(b, 0, 0); g.globalAlpha = 1; }
    });
    return () => {
      unsub();
      cv.removeEventListener('pointerdown', down);
      cv.removeEventListener('pointermove', move);
      cv.removeEventListener('pointerup', up);
      cv.removeEventListener('pointercancel', up);
    };
  }, [sceneKey, lit, visible]);
  return <canvas ref={ref} className={`${className} cursor-grab touch-pan-y active:cursor-grabbing`} title="Drag to spin" {...aria} />;
}

/** The flat SVG figure, for browsers without WebGL. */
function FlatAnim({ exerciseId, sceneKey, lit, className, aria, still }: { exerciseId: string; sceneKey: string; lit: Set<string>; className: string; aria: Aria; still: boolean }) {
  const scene = SCENES[sceneKey] ?? SCENES.idle!;
  const ref = useRef<SVGSVGElement>(null);
  const visible = useVisible(ref, '40px');
  const [t, setT] = useState(scene.dur * 0.35);
  useEffect(() => {
    if (still || !visible || reduced()) return;
    const offset = (exerciseId.length * 0.37) % scene.dur;
    let last = 0;
    return subscribe((now) => {
      if (now - last < 1 / 40) return;
      last = now;
      setT(now + offset);
    });
  }, [still, visible, scene.dur, exerciseId]);
  const b = bones(poseAt(scene, t), scene.view);
  return (
    <svg ref={ref} viewBox="0 0 100 100" className={className} {...aria}>
      <Figure b={b} scene={scene} lit={lit} />
    </svg>
  );
}

const C = {
  near: 'rgb(var(--fg) / 0.80)',
  far: 'rgb(var(--fg) / 0.40)',
  torso: 'rgb(var(--fg) / 0.70)',
  lit: 'rgb(var(--accent))',
  litFar: 'rgb(var(--accent) / 0.55)',
  kit: 'rgb(var(--muted) / 0.55)',
  prop: 'rgb(var(--accent))',
};

function seg(a: V, b: V, w: number, color: string, key: string) {
  return <line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />;
}

function prop(kind: Prop, hand: V, other: V | null, far: boolean, key: string) {
  const col = far ? 'rgb(var(--accent) / 0.55)' : C.prop;
  if (kind === 'db') {
    return (
      <g key={key}>
        <line x1={hand[0] - 3.4} y1={hand[1]} x2={hand[0] + 3.4} y2={hand[1]} stroke={col} strokeWidth={1.6} strokeLinecap="round" />
        <rect x={hand[0] - 5.4} y={hand[1] - 2.6} width={2.6} height={5.2} rx={0.8} fill={col} />
        <rect x={hand[0] + 2.8} y={hand[1] - 2.6} width={2.6} height={5.2} rx={0.8} fill={col} />
      </g>
    );
  }
  if (kind === 'bar') {
    if (far) return null;
    return (
      <g key={key}>
        {other && <line x1={hand[0]} y1={hand[1]} x2={other[0]} y2={other[1]} stroke={col} strokeWidth={1.4} strokeLinecap="round" />}
        <circle cx={hand[0]} cy={hand[1]} r={1.6} fill={col} />
      </g>
    );
  }
  if (kind === 'rope') return <circle key={key} cx={hand[0]} cy={hand[1] + 1.2} r={1.5} fill={col} />;
  return null;
}

function Figure({ b, scene, lit }: { b: Bones; scene: Scene; lit: Set<string> }) {
  const front = scene.view === 'front';
  const color = (s: string, far: boolean) => (lit.has(s) ? (far ? C.litFar : C.lit) : far ? C.far : C.near);
  const arm = (a: [V, V, V], far: boolean, k: string) => [
    seg(a[0], a[1], 5.2, color('upper', far), `${k}u`),
    seg(a[1], a[2], 4.4, color('fore', far), `${k}f`),
  ];
  const leg = (l: [V, V, V], far: boolean, k: string) => [
    seg(l[0], l[1], 7, color('thigh', far), `${k}t`),
    seg(l[1], l[2], 5.6, color('shin', far), `${k}s`),
    // foot: a short stub forward from the ankle
    seg(l[2], [l[2][0] + (front ? 0 : 4.2), l[2][1] + (front ? 1 : 0.6)], 3.6, far ? C.far : C.near, `${k}ft`),
  ];
  const midX = (b.legN[2][0] + b.legF[2][0]) / 2;
  const torsoCol = lit.has('torso') ? C.lit : C.torso;
  const shoulderLit = lit.has('shoulder');
  return (
    <g>
      <ellipse cx={midX} cy={GROUND + 1.6} rx={front ? 16 : 20} ry={2.2} fill="rgb(var(--fg) / 0.08)" />
      {scene.scenery?.map((d, i) => <path key={i} d={d} fill={C.kit} fillRule="evenodd" stroke={C.kit} strokeWidth={0.6} strokeLinejoin="round" />)}
      {scene.cable && (
        <g stroke="rgb(var(--muted) / 0.7)" strokeWidth={0.6}>
          <line x1={scene.cable[0]} y1={scene.cable[1]} x2={b.armN[2][0]} y2={b.armN[2][1]} />
          {front && <line x1={100 - scene.cable[0]} y1={scene.cable[1]} x2={b.armF[2][0]} y2={b.armF[2][1]} />}
        </g>
      )}
      {/* far side first */}
      {leg(b.legF, true, 'lf')}
      {!front && arm(b.armF, true, 'af')}
      {!front && prop(scene.prop ?? null, b.armF[2], null, true, 'pf')}
      {/* torso */}
      {front ? (
        <path
          d={`M${b.hip[0] - 5} ${b.hip[1] + 1} L${b.shoulder[0] - 8} ${b.shoulder[1]} Q${b.shoulder[0]} ${b.shoulder[1] - 2.4} ${b.shoulder[0] + 8} ${b.shoulder[1]} L${b.hip[0] + 5} ${b.hip[1] + 1} Z`}
          fill={torsoCol}
        />
      ) : (
        seg(b.hip, b.shoulder, 9.5, torsoCol, 'torso')
      )}
      <circle cx={b.head[0]} cy={b.head[1]} r={5.6} fill={C.near} />
      {seg(b.shoulder, [b.shoulder[0] + (b.head[0] - b.shoulder[0]) * 0.45, b.shoulder[1] + (b.head[1] - b.shoulder[1]) * 0.45], 3.6, C.near, 'neck')}
      {leg(b.legN, false, 'ln')}
      {front && arm(b.armF, false, 'af')}
      {front && prop(scene.prop ?? null, b.armF[2], null, false, 'pf')}
      {arm(b.armN, false, 'an')}
      {shoulderLit && <circle cx={b.armN[0][0]} cy={b.armN[0][1]} r={3.4} fill={C.lit} />}
      {shoulderLit && front && <circle cx={b.armF[0][0]} cy={b.armF[0][1]} r={3.4} fill={C.lit} />}
      {prop(scene.prop ?? null, b.armN[2], front || scene.prop === 'bar' ? b.armF[2] : null, false, 'pn')}
    </g>
  );
}
