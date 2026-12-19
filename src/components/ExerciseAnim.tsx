import { useEffect, useMemo, useRef, useState } from 'react';
import { getExercise } from '../lib/program';
import { muscleOf } from '../lib/muscles';
import { GROUND, SCENES, bones, poseAt, sceneKeyFor, segmentsOf, type Bones, type Prop, type Scene, type V } from '../lib/poses';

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

/** Animated figure showing how an exercise is done, with the working body parts tinted. */
export function ExerciseAnim({ exerciseId, className = '', label = true, still = false }: { exerciseId: string; className?: string; label?: boolean; still?: boolean }) {
  const ex = getExercise(exerciseId);
  const m = muscleOf(exerciseId);
  const key = sceneKeyFor(exerciseId, ex?.name ?? exerciseId, ex?.muscle);
  const scene = SCENES[key] ?? SCENES.idle!;
  const lit = useMemo(() => segmentsOf(m.primary), [m.primary]);
  const ref = useRef<SVGSVGElement>(null);
  const [t, setT] = useState(scene.dur * 0.35);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setVisible(true); return; }
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting), { rootMargin: '40px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (still || !visible || reduced()) return;
    // A little offset per exercise so a list of figures doesn't move in lockstep.
    const offset = (exerciseId.length * 0.37) % scene.dur;
    let last = 0;
    return subscribe((now) => {
      if (now - last < 1 / 40) return; // ~40 fps is plenty and kinder to cheap phones
      last = now;
      setT(now + offset);
    });
  }, [still, visible, scene.dur, exerciseId]);

  const b = bones(poseAt(scene, t), scene.view);
  return (
    <svg ref={ref} viewBox="0 0 100 100" className={className} role={label ? 'img' : undefined} aria-label={label ? `How to do ${ex?.name ?? 'this exercise'}` : undefined} aria-hidden={label ? undefined : true}>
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
