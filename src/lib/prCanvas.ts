/** PR share card: one 1080×1920 image in the Wrapped gym style, with the lift's figure at the top of the rep. */
import { fmtKg } from './calc';
import { fmtShort } from './date';
import { muscleOf, MUSCLE_NAME } from './muscles';
import { SCENES, bones, sceneKeyFor, segmentsOf, type Bones, type Scene, type V } from './poses';
import { prGain, type PRInfo } from './pr';
import { stillCanvas } from './render3d';
import { BODYF, CHALK, DIM, FAINT, GOLD, H, INK, SITE, W, font, hazard, rng, roundRect, text, wrap } from './wrappedCanvas';

export interface PRCardData {
  exerciseId: string;
  name: string;
  muscle?: string | null;
  date: string;
  pr: PRInfo;
  athlete: string;
  weeks: number;
}

export const setText = (p: PRInfo) =>
  p.kind === 'e1rm' ? `${fmtKg(p.set.w ?? 0)} kg × ${p.set.r}` : p.kind === 'secs' ? `${p.set.r} sec` : `${p.set.r} reps`;
const prevText = (p: PRInfo) =>
  p.kind === 'e1rm' ? `${fmtKg(p.prev.set.w ?? 0)} kg × ${p.prev.set.r}` : p.kind === 'secs' ? `${p.prev.set.r} sec` : `${p.prev.set.r} reps`;

/* The figure, drawn straight from the pose engine. */
function figure(c: CanvasRenderingContext2D, scene: Scene, b: Bones, lit: Set<string>, x: number, y: number, size: number) {
  const k = size / 100;
  const P = (p: V): [number, number] => [x + p[0] * k, y + p[1] * k];
  const line = (a: V, z: V, w: number, col: string) => {
    c.strokeStyle = col;
    c.lineWidth = w * k;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(...P(a));
    c.lineTo(...P(z));
    c.stroke();
  };
  const col = (s: string, far: boolean) => (lit.has(s) ? (far ? 'rgba(250,190,70,0.55)' : GOLD) : far ? 'rgba(242,241,236,0.38)' : 'rgba(242,241,236,0.86)');
  const front = scene.view === 'front';
  c.fillStyle = 'rgba(255,255,255,0.07)';
  c.beginPath();
  c.ellipse(...P([50, 97.6]), (front ? 16 : 22) * k, 2.4 * k, 0, 0, Math.PI * 2);
  c.fill();
  for (const d of scene.scenery ?? []) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.fillStyle = 'rgba(242,241,236,0.32)';
    c.fill(new Path2D(d), 'evenodd');
    c.restore();
  }
  if (scene.cable) {
    line(scene.cable, b.armN[2], 0.6, 'rgba(242,241,236,0.35)');
    if (front) line([100 - scene.cable[0], scene.cable[1]], b.armF[2], 0.6, 'rgba(242,241,236,0.35)');
  }
  const leg = (l: [V, V, V], far: boolean) => { line(l[0], l[1], 7, col('thigh', far)); line(l[1], l[2], 5.6, col('shin', far)); line(l[2], [l[2][0] + (front ? 0 : 4.2), l[2][1] + 0.6], 3.6, far ? 'rgba(242,241,236,0.38)' : 'rgba(242,241,236,0.86)'); };
  const arm = (a: [V, V, V], far: boolean) => { line(a[0], a[1], 5.2, col('upper', far)); line(a[1], a[2], 4.4, col('fore', far)); };
  const prop = (h: V, far: boolean) => {
    if (scene.prop === 'db') {
      c.fillStyle = far ? 'rgba(250,190,70,0.55)' : GOLD;
      line([h[0] - 3.4, h[1]], [h[0] + 3.4, h[1]], 1.6, far ? 'rgba(250,190,70,0.55)' : GOLD);
      const [px, py] = P(h);
      c.fillRect(px - 5.4 * k, py - 2.6 * k, 2.6 * k, 5.2 * k);
      c.fillRect(px + 2.8 * k, py - 2.6 * k, 2.6 * k, 5.2 * k);
    }
  };
  leg(b.legF, true);
  if (!front) { arm(b.armF, true); prop(b.armF[2], true); }
  if (front) {
    c.fillStyle = lit.has('torso') ? GOLD : 'rgba(242,241,236,0.74)';
    c.beginPath();
    c.moveTo(...P([b.hip[0] - 5, b.hip[1] + 1]));
    c.lineTo(...P([b.shoulder[0] - 8, b.shoulder[1]]));
    c.lineTo(...P([b.shoulder[0] + 8, b.shoulder[1]]));
    c.lineTo(...P([b.hip[0] + 5, b.hip[1] + 1]));
    c.closePath();
    c.fill();
  } else line(b.hip, b.shoulder, 9.5, lit.has('torso') ? GOLD : 'rgba(242,241,236,0.74)');
  c.fillStyle = 'rgba(242,241,236,0.86)';
  c.beginPath();
  c.arc(...P(b.head), 5.6 * k, 0, Math.PI * 2);
  c.fill();
  leg(b.legN, false);
  if (front) { arm(b.armF, false); prop(b.armF[2], false); }
  arm(b.armN, false);
  if (lit.has('shoulder')) {
    c.fillStyle = GOLD;
    for (const a of front ? [b.armN, b.armF] : [b.armN]) { c.beginPath(); c.arc(...P(a[0]), 3.4 * k, 0, Math.PI * 2); c.fill(); }
  }
  if (scene.prop === 'bar' || (scene.prop === 'rope')) {
    if (scene.prop === 'bar') line(b.armN[2], b.armF[2], 1.4, GOLD);
    c.fillStyle = GOLD;
    c.beginPath(); c.arc(...P(b.armN[2]), 1.6 * k, 0, Math.PI * 2); c.fill();
  } else prop(b.armN[2], false);
}

export function drawPR(c: CanvasRenderingContext2D, d: PRCardData) {
  const p = d.pr;
  c.fillStyle = INK;
  c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(W / 2, 640, 60, W / 2, 640, 1100);
  g.addColorStop(0, GOLD + '38');
  g.addColorStop(1, GOLD + '00');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,255,255,0.035)';
  c.lineWidth = 2;
  for (let x = 0; x <= W; x += 180) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y <= H; y += 180) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  const r = rng(d.date.length * 97 + d.name.length);
  for (let i = 0; i < 900; i++) {
    c.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.06})`;
    const x = r() * W, y = r() * H, s = r() * 2.6 + 0.4;
    c.fillRect(x, y, s, s);
  }
  // Ghost word.
  c.save();
  c.translate(W / 2, 1180);
  c.rotate(-0.16);
  font(c, 520);
  c.textAlign = 'center';
  c.lineWidth = 3;
  c.strokeStyle = 'rgba(255,255,255,0.05)';
  c.strokeText('PR', 0, 0);
  c.restore();

  hazard(c, 0, 34, GOLD);
  text(c, 'LEAN LOG', 72, 132, { size: 44, spacing: 6 });
  text(c, fmtShort(d.date).toUpperCase(), W - 72, 132, { size: 44, spacing: 4, align: 'right', color: DIM });

  // Figure at the top of the rep.
  const key = sceneKeyFor(d.exerciseId, d.name, d.muscle);
  const scene = SCENES[key] ?? SCENES.idle!;
  const pose = scene.frames[scene.mode === 'loop' ? 0 : scene.frames.length - 1]!;
  const m = muscleOf(d.exerciseId);
  const seg = segmentsOf(m.primary);
  const solid = stillCanvas(key, { torso: seg.has('torso'), shoulder: seg.has('shoulder'), upper: seg.has('upper'), fore: seg.has('fore'), thigh: seg.has('thigh'), shin: seg.has('shin') }, 720);
  if (solid) c.drawImage(solid, (W - 720) / 2, 150, 720, 720);
  else figure(c, scene, bones(pose, scene.view), seg, (W - 660) / 2, 170, 660);

  text(c, 'NEW PERSONAL RECORD', W / 2, 930, { size: 54, spacing: 8, color: GOLD, align: 'center' });
  font(c, 92, 700);
  const lines = wrap(c, d.name.toUpperCase(), W - 144).slice(0, 2);
  lines.forEach((l, i) => text(c, l, W / 2, 1040 + i * 92, { size: 92, align: 'center', maxW: W - 144 }));
  const y0 = 1040 + (lines.length - 1) * 92;
  text(c, setText(p), W / 2, y0 + 250, { size: 230, align: 'center', color: CHALK, maxW: W - 120 });

  // Gain pill.
  const gain = prGain(p);
  font(c, 64, 700);
  const gw = c.measureText(gain).width + 80;
  roundRect(c, (W - gw) / 2, y0 + 310, gw, 100, 50);
  c.fillStyle = GOLD;
  c.fill();
  text(c, gain, W / 2, y0 + 382, { size: 64, align: 'center', color: INK });

  const detail = p.kind === 'e1rm' ? `Estimated 1RM ${fmtKg(Math.round(p.score * 2) / 2)} kg` : p.kind === 'secs' ? 'Longest hold yet' : 'Most reps yet';
  text(c, detail, W / 2, y0 + 490, { size: 40, weight: 600, family: BODYF, align: 'center', color: CHALK });
  text(c, `Previous best ${prevText(p)} · ${fmtShort(p.prev.date)}`, W / 2, y0 + 550, { size: 34, weight: 500, family: BODYF, align: 'center', color: DIM, maxW: W - 144 });
  const hits = m.primary.slice(0, 3).map((x) => MUSCLE_NAME[x]).join(' · ');
  if (hits) text(c, hits.toUpperCase(), W / 2, y0 + 620, { size: 32, weight: 600, align: 'center', color: GOLD, spacing: 3, maxW: W - 144 });

  // Footer.
  c.fillStyle = FAINT;
  c.fillRect(72, H - 230, W - 144, 2);
  text(c, d.athlete.toUpperCase(), 72, H - 160, { size: 52, spacing: 3, maxW: 560 });
  if (d.weeks > 0) text(c, `${d.weeks}-WEEK STREAK`, W - 72, H - 160, { size: 44, spacing: 3, align: 'right', color: GOLD });
  hazard(c, H - 34, 34, GOLD);
  text(c, SITE, 72, H - 72, { size: 30, weight: 500, family: BODYF, color: DIM });
  text(c, `beat ${p.sessions} earlier ${p.sessions === 1 ? 'session' : 'sessions'}`, W - 72, H - 72, { size: 30, weight: 500, family: BODYF, color: DIM, align: 'right' });
}

export function renderPR(d: PRCardData): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d');
  if (c) drawPR(c, d);
  return cv;
}
