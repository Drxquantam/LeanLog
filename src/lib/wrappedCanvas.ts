import { BACK, BODY, FRONT, bestView, type Shape } from '../components/BodyMap';
import { fmtKg } from './calc';
import type { Muscle } from './muscles';
import { volumeCompare, type WrapStats } from './wrapped';

/**
 * Wrapped cards: three 1080×1920 story-sized images drawn on a canvas, so they can be shared as
 * pictures to Instagram/WhatsApp. Gym look: dark rubber floor, chalk dust, hazard tape, big condensed type.
 */

export const W = 1080;
export const H = 1920;

export const INK = '#0b0c0f';
export const CHALK = '#f2f1ec';
export const DIM = 'rgba(242,241,236,0.62)';
export const FAINT = 'rgba(242,241,236,0.14)';
export const BLUE = '#5cc8fa';
export const CORAL = '#ff7a5c';
export const GOLD = '#fabe46';
export const DISPLAY = '"Barlow Condensed", "Arial Narrow", sans-serif';
export const BODYF = '"Inter Variable", Inter, system-ui, sans-serif';
export const SITE = 'healthx-fy99.netlify.app';

export async function fontsReady(): Promise<void> {
  try {
    await Promise.all([
      document.fonts.load(`700 200px ${DISPLAY}`),
      document.fonts.load(`600 60px ${DISPLAY}`),
      document.fonts.load(`500 40px ${BODYF}`),
      document.fonts.load(`700 40px ${BODYF}`),
    ]);
    await document.fonts.ready;
  } catch { /* draw with fallbacks */ }
}

/* ---- helpers ---- */

export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

export const font = (c: CanvasRenderingContext2D, size: number, weight = 700, family = DISPLAY) => {
  c.font = `${weight} ${size}px ${family}`;
};

export function text(c: CanvasRenderingContext2D, s: string, x: number, y: number, opts: { size: number; color?: string; weight?: number; family?: string; align?: CanvasTextAlign; spacing?: number; maxW?: number }) {
  font(c, opts.size, opts.weight ?? 700, opts.family ?? DISPLAY);
  c.fillStyle = opts.color ?? CHALK;
  c.textAlign = opts.align ?? 'left';
  c.textBaseline = 'alphabetic';
  (c as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${opts.spacing ?? 0}px`;
  if (opts.maxW) {
    // Shrink to fit rather than overflow.
    let size = opts.size;
    while (size > 20 && c.measureText(s).width > opts.maxW) font(c, (size -= 4), opts.weight ?? 700, opts.family ?? DISPLAY);
  }
  c.fillText(s, x, y);
  (c as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '0px';
}

export function wrap(c: CanvasRenderingContext2D, s: string, maxW: number): string[] {
  const words = s.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (c.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

export function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function hazard(c: CanvasRenderingContext2D, y: number, h: number, color: string) {
  c.save();
  c.beginPath();
  c.rect(0, y, W, h);
  c.clip();
  c.fillStyle = INK;
  c.fillRect(0, y, W, h);
  c.fillStyle = color;
  for (let x = -h; x < W + h; x += 56) {
    c.beginPath();
    c.moveTo(x, y + h);
    c.lineTo(x + 28, y + h);
    c.lineTo(x + 28 + h, y);
    c.lineTo(x + h, y);
    c.closePath();
    c.fill();
  }
  c.restore();
}

/** Shared background: floor, chalk dust, a huge ghost word, tape and header/footer. */
function frame(c: CanvasRenderingContext2D, s: WrapStats, hue: string, ghost: string, page: number, seed: number) {
  c.fillStyle = INK;
  c.fillRect(0, 0, W, H);
  // Glow from the top corner in the card's colour.
  const g = c.createRadialGradient(W * 0.85, 140, 40, W * 0.85, 140, 1200);
  g.addColorStop(0, hue + '40');
  g.addColorStop(1, hue + '00');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // Rubber floor tiles.
  c.strokeStyle = 'rgba(255,255,255,0.035)';
  c.lineWidth = 2;
  for (let x = 0; x <= W; x += 180) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y <= H; y += 180) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // Chalk dust.
  const r = rng(seed);
  for (let i = 0; i < 900; i++) {
    c.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.06})`;
    const x = r() * W, y = r() * H, d = r() * 2.6 + 0.4;
    c.fillRect(x, y, d, d);
  }
  // Ghost word.
  c.save();
  c.translate(W / 2, H * 0.56);
  c.rotate(-0.16);
  font(c, 400);
  c.textAlign = 'center';
  c.lineWidth = 3;
  c.strokeStyle = 'rgba(255,255,255,0.05)';
  c.strokeText(ghost, 0, 0);
  c.restore();

  hazard(c, 0, 34, GOLD);
  text(c, 'LEAN LOG', 72, 132, { size: 44, spacing: 6 });
  font(c, 44);
  (c as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '6px';
  const lw = c.measureText('LEAN LOG').width;
  (c as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '0px';
  text(c, 'WRAPPED', 72 + lw + 18, 132, { size: 44, spacing: 6, color: hue });
  text(c, s.label.toUpperCase(), W - 72, 132, { size: 44, spacing: 4, align: 'right', color: DIM, maxW: 420 });
  // Page pips.
  for (let i = 0; i < 3; i++) {
    c.fillStyle = i === page ? hue : FAINT;
    roundRect(c, 72 + i * 70, 168, 58, 8, 4);
    c.fill();
  }
  hazard(c, H - 34, 34, GOLD);
  text(c, SITE, 72, H - 72, { size: 30, weight: 500, family: BODYF, color: DIM });
  text(c, `${page + 1}/3`, W - 72, H - 72, { size: 34, align: 'right', color: DIM });
}

function stat(c: CanvasRenderingContext2D, x: number, y: number, value: string, label: string, color: string, w = 300) {
  text(c, value, x, y, { size: 120, color, maxW: w });
  text(c, label.toUpperCase(), x, y + 52, { size: 32, color: DIM, spacing: 3, weight: 600 });
}

/* ---- Card 1: the grind ---- */

export function drawGrind(c: CanvasRenderingContext2D, s: WrapStats) {
  frame(c, s, BLUE, 'GRIND', 0, 11);
  text(c, s.period.kind === 'year' ? 'THIS YEAR YOU SHOWED UP' : 'THIS MONTH YOU SHOWED UP', 72, 330, { size: 52, spacing: 3, color: DIM });
  text(c, String(s.workouts), 60, 690, { size: 430, color: BLUE });
  font(c, 430);
  const nW = c.measureText(String(s.workouts)).width;
  text(c, s.workouts === 1 ? 'TIME' : 'TIMES', 60 + nW + 28, 690, { size: 110, color: CHALK });
  if (s.gymDays > 0) text(c, `out of ${s.gymDays} gym days`, 60 + nW + 32, 560, { size: 38, weight: 500, family: BODYF, color: DIM });

  // Calendar heatmap (month) or month bars (year).
  const top = 790;
  if (s.period.kind === 'month') {
    const first = new Date(s.period.year, s.period.month, 1);
    const lead = (first.getDay() + 6) % 7; // Monday first
    // Fit 4-6 week rows between the header and the stats (top + 26 … ~1440).
    const rows = Math.ceil((lead + s.heat.length) / 7);
    const gap = 14;
    const cell = Math.min(112, Math.floor((1440 - (top + 26) - (rows - 1) * gap) / rows));
    const x0 = (W - (7 * cell + 6 * gap)) / 2;
    'MTWTFSS'.split('').forEach((d, i) => text(c, d, x0 + i * (cell + gap) + cell / 2, top, { size: 30, color: DIM, align: 'center', weight: 600 }));
    const max = Math.max(1, ...s.heat);
    s.heat.forEach((n, i) => {
      const k = i + lead;
      const x = x0 + (k % 7) * (cell + gap);
      const y = top + 26 + Math.floor(k / 7) * (cell + gap);
      roundRect(c, x, y, cell, cell, 18);
      if (n > 0) {
        c.fillStyle = BLUE;
        c.globalAlpha = 0.45 + 0.55 * (n / max);
        c.fill();
        c.globalAlpha = 1;
      } else {
        c.fillStyle = 'rgba(255,255,255,0.06)';
        c.fill();
      }
      text(c, String(i + 1), x + 16, y + 40, { size: 30, weight: 600, color: n > 0 ? INK : 'rgba(255,255,255,0.3)' });
    });
  } else {
    const max = Math.max(1, ...s.heat);
    const bw = 62, gap = netGap(12, bw), x0 = 72, base = top + 640;
    s.heat.forEach((n, i) => {
      const h = 40 + (n / max) * 540;
      roundRect(c, x0 + i * (bw + gap), base - h, bw, h, 12);
      c.fillStyle = n ? BLUE : 'rgba(255,255,255,0.08)';
      c.fill();
      if (n) text(c, String(n), x0 + i * (bw + gap) + bw / 2, base - h - 14, { size: 34, align: 'center' });
      text(c, 'JFMAMJJASOND'[i]!, x0 + i * (bw + gap) + bw / 2, base + 44, { size: 32, align: 'center', color: DIM });
    });
  }

  const y = 1600;
  stat(c, 72, y, s.sets.toLocaleString('en-IN'), 'sets', CHALK);
  stat(c, 400, y, `${fmtKg(Math.round(s.volumeKg / 100) / 10)}t`, 'lifted', CHALK);
  stat(c, 740, y, String(s.bestRun), 'best streak', CHALK, 280);
  text(c, volumeCompare(s.volumeKg), 72, y + 140, { size: 40, weight: 500, family: BODYF, color: BLUE, maxW: W - 144 });
}

const netGap = (n: number, bw: number) => (W - 144 - n * bw) / (n - 1);

/* ---- Card 2: top lifts and top muscle ---- */

function drawShape(c: CanvasRenderingContext2D, sh: Shape, mirror: boolean) {
  c.save();
  if (mirror) { c.translate(120, 0); c.scale(-1, 1); }
  if (sh.e) { c.beginPath(); c.ellipse(sh.e[0], sh.e[1], sh.e[2], sh.e[3], 0, 0, Math.PI * 2); c.fill(); }
  else if (sh.r) { roundRect(c, sh.r[0], sh.r[1], sh.r[2], sh.r[3], 2.2); c.fill(); }
  else if (sh.d) c.fill(new Path2D(sh.d));
  c.restore();
}

function figure(c: CanvasRenderingContext2D, x: number, y: number, h: number, lit: Muscle[], color: string) {
  const view = bestView(lit);
  const map = view === 'front' ? FRONT : BACK;
  const k = h / 236;
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.fillStyle = '#1f2126';
  c.strokeStyle = 'rgba(255,255,255,0.22)';
  c.lineWidth = 0.8;
  for (const d of BODY) { const p = new Path2D(d); c.fill(p); c.stroke(p); }
  const on = new Set(lit);
  for (const [m, shapes] of Object.entries(map) as [Muscle, Shape[]][]) {
    c.fillStyle = on.has(m) ? color : 'rgba(255,255,255,0.12)';
    for (const sh of shapes) { drawShape(c, sh, false); drawShape(c, sh, true); }
  }
  c.restore();
}

export function drawTopLifts(c: CanvasRenderingContext2D, s: WrapStats) {
  frame(c, s, CORAL, 'REPS', 1, 23);
  text(c, 'YOUR TOP LIFTS', 72, 330, { size: 52, spacing: 3, color: DIM });
  if (!s.top.length) text(c, 'No lifts logged yet.', 72, 460, { size: 80 });
  s.top.forEach((t, i) => {
    const y = 470 + i * 150;
    text(c, String(i + 1), 72, y, { size: 120, color: i === 0 ? CORAL : 'rgba(255,255,255,0.28)' });
    text(c, t.name.toUpperCase(), 190, y - 34, { size: i === 0 ? 76 : 64, maxW: 720 });
    text(c, `${t.sets} sets`, 192, y + 14, { size: 34, weight: 500, family: BODYF, color: DIM });
  });

  // Top muscle, like a "top genre".
  const region = s.regions[0];
  const total = s.regions.reduce((a, r) => a + r.sets, 0);
  const y0 = 1230;
  roundRect(c, 56, y0, W - 112, 560, 36);
  c.fillStyle = 'rgba(255,255,255,0.05)';
  c.fill();
  c.strokeStyle = CORAL + '66';
  c.lineWidth = 3;
  c.stroke();
  text(c, 'TOP MUSCLE', 104, y0 + 92, { size: 40, spacing: 4, color: DIM });
  text(c, (region?.region ?? '—').toUpperCase(), 100, y0 + 260, { size: 190, color: CORAL, maxW: 560 });
  if (region && total) {
    const pct = Math.round((region.sets / total) * 100);
    text(c, `${pct}% of every set you did`, 104, y0 + 330, { size: 38, weight: 500, family: BODYF, color: CHALK });
    const rest = s.regions.slice(1, 4).map((r) => r.region).join(' · ');
    if (rest) text(c, `then ${rest}`, 104, y0 + 390, { size: 34, weight: 500, family: BODYF, color: DIM, maxW: 560 });
  }
  if (s.topMuscles.length) figure(c, W - 104 - 230, y0 + 40, 480, s.topMuscles, CORAL);
}

/* ---- Card 3: gym personality ---- */

export function drawPersona(c: CanvasRenderingContext2D, s: WrapStats) {
  frame(c, s, GOLD, 'BEAST', 2, 37);
  text(c, 'YOUR GYM PERSONALITY', 72, 330, { size: 52, spacing: 3, color: DIM });
  font(c, 210);
  const lines = wrap(c, s.archetype.title.toUpperCase(), W - 144);
  lines.forEach((l, i) => text(c, l, 66, 540 + i * 190, { size: 210, color: GOLD, maxW: W - 132 }));
  const after = 540 + (lines.length - 1) * 190 + 90;
  font(c, 46, 500, BODYF);
  const said = wrap(c, s.archetype.line, W - 144);
  said.forEach((l, i) => text(c, l, 72, after + i * 62, { size: 46, weight: 500, family: BODYF }));

  // Records broken: the biggest jumps first, as many as fit above the tiles.
  let y = after + said.length * 62 + 70;
  if (s.prs.length && y < 1040) {
    text(c, 'RECORDS BROKEN', 72, y, { size: 36, spacing: 3, color: DIM });
    y += 26;
    for (const p of s.prs) {
      if (y + 74 > 1130) break;
      roundRect(c, 72, y, W - 144, 66, 18);
      c.fillStyle = 'rgba(250,190,70,0.10)';
      c.fill();
      text(c, p.name.toUpperCase(), 100, y + 46, { size: 40, maxW: 560 });
      text(c, `${fmtKg(p.set.w ?? 0)} × ${p.set.r}`, W - 100, y + 46, { size: 40, color: GOLD, align: 'right' });
      y += 80;
    }
  }

  // 2 × 2 stat tiles.
  const tiles: [string, string][] = [];
  tiles.push([String(s.prs.length), s.prs.length === 1 ? 'personal record' : 'personal records']);
  tiles.push([s.heaviest ? `${fmtKg(s.heaviest.set.w ?? 0)} kg` : '—', s.heaviest ? `heaviest · ${s.heaviest.name}` : 'heaviest lift']);
  if (s.weightStart !== null && s.weightEnd !== null) {
    const d = Math.round((s.weightEnd - s.weightStart) * 10) / 10;
    tiles.push([`${d > 0 ? '+' : ''}${fmtKg(d)} kg`, 'body weight']);
  } else tiles.push([s.reps.toLocaleString('en-IN'), 'reps']);
  tiles.push(s.avgSteps ? [s.avgSteps.toLocaleString('en-IN'), 'avg steps a day'] : [`${s.cardioMin}`, 'cardio minutes']);
  const tw = (W - 144 - 32) / 2, th = 250, ty = 1180;
  tiles.forEach(([v, l], i) => {
    const x = 72 + (i % 2) * (tw + 32);
    const y = ty + Math.floor(i / 2) * (th + 32);
    roundRect(c, x, y, tw, th, 32);
    c.fillStyle = 'rgba(255,255,255,0.06)';
    c.fill();
    text(c, v, x + 36, y + 140, { size: 110, color: i === 0 ? GOLD : CHALK, maxW: tw - 72 });
    text(c, l.toUpperCase(), x + 38, y + 200, { size: 30, weight: 600, spacing: 2, color: DIM, maxW: tw - 76 });
  });
  const latest = [...s.prs].sort((a, b) => b.date.localeCompare(a.date))[0];
  if (latest) {
    text(c, `Latest PR: ${latest.name} ${fmtKg(latest.set.w ?? 0)} × ${latest.set.r}`, 72, 1780, { size: 36, weight: 500, family: BODYF, color: GOLD, maxW: W - 144 });
  }
}

export const CARDS = [
  { key: 'grind', title: 'The grind', draw: drawGrind },
  { key: 'lifts', title: 'Top lifts', draw: drawTopLifts },
  { key: 'persona', title: 'Gym personality', draw: drawPersona },
] as const;

export function renderCard(i: number, s: WrapStats): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d');
  if (c) CARDS[i]!.draw(c, s);
  return cv;
}

export function toBlob(cv: HTMLCanvasElement): Promise<Blob> {
  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('no image'))), 'image/png'));
}
