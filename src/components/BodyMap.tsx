import type { Muscle } from '../lib/muscles';

/**
 * A simple front/back body figure with muscles drawn as shapes. Muscles an exercise works
 * hardest are lit solid; helpers are lit lightly. Left-side shapes are mirrored for the right.
 */

export type Shape = { d?: string; e?: [number, number, number, number]; r?: [number, number, number, number] };

// Shapes on the figure's left side (viewer's left). Each is mirrored around x = 60.
export const FRONT: Partial<Record<Muscle, Shape[]>> = {
  frontDelt: [{ e: [38.5, 43, 6.5, 7.5] }],
  sideDelt: [{ e: [31.5, 46, 3.6, 7.5] }],
  chestUpper: [{ d: 'M43 42 Q51 38.5 58.6 40.5 L58.6 47.5 Q50.5 47.2 43.2 49.2 Z' }],
  chestMid: [{ d: 'M43.2 50.4 Q50.5 48.6 58.6 48.8 L58.6 56 Q50.4 57.4 43.8 57.6 Z' }],
  chestLower: [{ d: 'M44 58.8 Q51 58.8 58.6 57.3 L58.6 61.8 Q51.5 65.6 46.2 64.4 Z' }],
  biceps: [{ e: [29.4, 62, 4.8, 10] }],
  brachialis: [{ e: [25.6, 74.5, 3.2, 4.8] }],
  forearmFlex: [{ d: 'M22.5 80 Q27.8 82 26.5 96 Q25.2 108 22 112 Q18.4 108 18.6 96 Q19 84 22.5 80 Z' }],
  absUpper: [{ r: [52.6, 67, 6.6, 9.2] }, { r: [52.6, 77.8, 6.6, 9.2] }],
  absLower: [{ r: [52.6, 88.6, 6.6, 9.2] }, { d: 'M52.6 99.4 L59.2 99.4 L59.2 116 Q55 113 52.6 109 Z' }],
  obliques: [{ d: 'M43.6 68 L50.6 69 L50.6 110 Q46.5 104 44.4 98 Z' }],
  quads: [{ d: 'M42.6 132 Q51 129 57.4 134 Q57.4 156 55 172 Q48 176 44.4 170 Q40.4 152 42.6 132 Z' }],
  adductors: [{ d: 'M57.8 133 Q59.6 140 59.4 152 Q57.8 156 56.6 150 Q56.4 140 57.8 133 Z' }],
  calves: [{ e: [48.4, 198, 4.4, 12] }],
};

export const BACK: Partial<Record<Muscle, Shape[]>> = {
  traps: [{ d: 'M60 27.5 L60 60 Q55.6 49 51 44 Q44 40.5 38.6 38.6 Q47 33 52.6 29.6 Z' }],
  rearDelt: [{ e: [37.8, 44, 6.5, 7] }],
  sideDelt: [{ e: [31.5, 46, 3.6, 7.5] }],
  midBack: [{ d: 'M51.2 45.6 Q55.8 50 58.8 61 L58.8 72 Q52.6 67.6 47.4 61.4 Q48.6 52 51.2 45.6 Z' }],
  lats: [{ d: 'M41.6 51 Q45.4 60 58.6 74 L58.6 82 Q54.4 92 47.6 101 Q42.2 92 40 78 Q39.2 62 41.6 51 Z' }],
  lowerBack: [{ r: [52.4, 84, 6.8, 28] }],
  triceps: [{ e: [29.2, 61, 5, 10.5] }],
  forearmExt: [{ d: 'M22.5 80 Q27.8 82 26.5 96 Q25.2 108 22 112 Q18.4 108 18.6 96 Q19 84 22.5 80 Z' }],
  glutes: [{ d: 'M41.6 120 Q50.6 114 59 120 L59 140 Q50 145 42.6 139 Q39.4 130 41.6 120 Z' }],
  hamstrings: [{ d: 'M42.8 144 Q51 147.6 57.2 144 Q57.8 160 55.2 176 Q48.4 180 44.6 174 Q41.2 160 42.8 144 Z' }],
  calves: [{ d: 'M43.6 184 Q48.6 180 53.6 184 Q55 194 52.4 204 Q48.4 207 44.6 204 Q42 194 43.6 184 Z' }],
  soleus: [{ e: [48.6, 212.5, 4.2, 6.4] }],
};

/** Silhouette both views share (head, torso, arms, legs). */
export const BODY = [
  'M60 6 a10.5 11.5 0 1 0 0.01 0 Z',
  'M54.6 26 L65.4 26 L66 32 L54 32 Z',
  'M38 36 Q60 29 82 36 Q88 40 86.5 62 Q85.5 90 82 118 L84 132 Q80 136 60 137 Q40 136 36 132 L38 118 Q34.5 90 33.5 62 Q32 40 38 36 Z',
  'M34 37 Q27 39 25.5 50 Q23 66 22 80 Q16 96 17 112 Q17.6 118 21 120 Q24 118 25.6 112 Q29 98 30.5 84 Q35 66 37 50 Z',
  'M86 37 Q93 39 94.5 50 Q97 66 98 80 Q104 96 103 112 Q102.4 118 99 120 Q96 118 94.4 112 Q91 98 89.5 84 Q85 66 83 50 Z',
  'M40 130 Q50 126 59.4 131 Q59.6 160 57 182 Q57.6 200 55 222 L55.6 232 L44 232 L45 222 Q41 200 42.4 182 Q38.6 158 40 130 Z',
  'M80 130 Q70 126 60.6 131 Q60.4 160 63 182 Q62.4 200 65 222 L64.4 232 L76 232 L75 222 Q79 200 77.6 182 Q81.4 158 80 130 Z',
];

function draw(s: Shape, mirror: boolean, key: string, fill: string) {
  const tr = mirror ? 'translate(120 0) scale(-1 1)' : undefined;
  if (s.e) return <ellipse key={key} cx={s.e[0]} cy={s.e[1]} rx={s.e[2]} ry={s.e[3]} fill={fill} transform={tr} />;
  if (s.r) return <rect key={key} x={s.r[0]} y={s.r[1]} width={s.r[2]} height={s.r[3]} rx={2.2} fill={fill} transform={tr} />;
  return <path key={key} d={s.d} fill={fill} transform={tr} />;
}

export const FRONT_MUSCLES = new Set(Object.keys(FRONT) as Muscle[]);
export const BACK_MUSCLES = new Set(Object.keys(BACK) as Muscle[]);

/** Which view shows these muscles best. */
export function bestView(primary: Muscle[]): 'front' | 'back' {
  const front = primary.filter((m) => FRONT_MUSCLES.has(m)).length;
  const back = primary.filter((m) => BACK_MUSCLES.has(m)).length;
  return back > front ? 'back' : 'front';
}

export function BodyFigure({ view, primary, secondary = [], className, label }: {
  view: 'front' | 'back';
  primary: Muscle[];
  secondary?: Muscle[];
  className?: string;
  label?: string;
}) {
  const map = view === 'front' ? FRONT : BACK;
  const on = new Set(primary);
  const help = new Set(secondary);
  return (
    <svg viewBox="0 0 120 236" className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {BODY.map((d, i) => <path key={i} d={d} fill="rgb(var(--raised))" stroke="rgb(var(--line))" strokeWidth="0.8" />)}
      {(Object.entries(map) as [Muscle, Shape[]][]).map(([m, shapes]) => {
        const fill = on.has(m) ? 'rgb(var(--accent))' : help.has(m) ? 'rgb(var(--accent) / 0.38)' : 'rgb(var(--line) / 0.9)';
        return shapes.flatMap((s, i) => [draw(s, false, `${m}${i}l`, fill), draw(s, true, `${m}${i}r`, fill)]);
      })}
    </svg>
  );
}

/** Front and back side by side, with a legend. */
export function BodyMap({ primary, secondary = [] }: { primary: Muscle[]; secondary?: Muscle[] }) {
  return (
    <div>
      <div className="flex justify-center gap-6">
        <figure className="text-center">
          <BodyFigure view="front" primary={primary} secondary={secondary} className="h-60 w-auto" label="Front of body" />
          <figcaption className="mt-1 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-faint">Front</figcaption>
        </figure>
        <figure className="text-center">
          <BodyFigure view="back" primary={primary} secondary={secondary} className="h-60 w-auto" label="Back of body" />
          <figcaption className="mt-1 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-faint">Back</figcaption>
        </figure>
      </div>
      <div className="mt-3 flex justify-center gap-4 text-[12px] text-muted">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-accent" /> Main muscle</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-accent/40" /> Helps</span>
      </div>
    </div>
  );
}
