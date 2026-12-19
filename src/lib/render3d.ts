/**
 * Tiny 3D renderer for the exercise figures: a clay mannequin raymarched in one fragment shader
 * (signed distance fields), with soft shadows, ambient occlusion, rim light and a contact shadow.
 * The pose engine (poses.ts) drives it: its 2D keyframes are mapped into 3D, limbs get their real
 * shoulder/hip width, and the camera sits at a three-quarter angle so it reads as 3D.
 *
 * One WebGL context for the whole app: every figure is rendered on a shared canvas and copied to
 * its own 2D canvas or image. No library, ~0 KB of models. Returns null where WebGL is missing,
 * and callers fall back to the flat SVG figure.
 */
import { GROUND, SCENES, bones, poseAt, type Pose, type Scene, type V } from './poses';

export type V3 = [number, number, number];

/* ---------------- Shader ---------------- */

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform vec3 uCam, uTgt;
uniform vec3 uJ[17];
uniform vec3 uLitA, uLitB;
uniform vec4 uCapA[8]; uniform vec4 uCapB[8]; uniform int uNCap;
uniform vec4 uCylC[8]; uniform vec4 uCylA[8]; uniform int uNCyl;
uniform vec4 uBoxC[12]; uniform vec4 uBoxH[12]; uniform int uNBox;
uniform vec4 uTor[2]; uniform int uNTor;
uniform vec3 uBMin, uBMax;
uniform vec3 uAccent;

float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5*(b-a)/k, 0.0, 1.0); return mix(b, a, h) - k*h*(1.0-h); }
float sdTaper(vec3 p, vec3 a, vec3 b, float r1, float r2){
  vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba)/max(dot(ba, ba), 1e-4), 0.0, 1.0);
  return length(pa - ba*h) - mix(r1, r2, h);
}
float sdEll(vec3 p, vec3 r){ float k0 = length(p/r); float k1 = length(p/(r*r)); return k0*(k0-1.0)/max(k1, 1e-4); }
float sdBox(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }
float sdCyl(vec3 p, vec3 c, vec3 ax, float r, float h){
  vec3 q = p - c; float t = dot(q, ax); vec2 d = vec2(length(q - ax*t) - r, abs(t) - h);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - 0.25;
}

// Material ids: 0 clay, 1-6 body regions (torso, shoulder, upper arm, forearm, thigh, shin), 7 metal, 8 cable, 9 kit.
vec2 un(vec2 a, vec2 b){ return a.x < b.x ? a : b; }
vec2 sun(vec2 a, vec2 b, float k){ float d = smin(a.x, b.x, k); return vec2(d, a.x < b.x ? a.y : b.y); }

vec2 body(vec3 p){
  vec3 hip = uJ[0], sh = uJ[1];
  vec3 u = normalize(sh - hip); vec3 l = vec3(0.0, 0.0, 1.0); vec3 f = normalize(cross(u, l));
  vec3 q = p - hip; vec3 lp = vec3(dot(q, f), dot(q, u), dot(q, l));
  float tl = length(sh - hip);
  float chest = sdEll(lp - vec3(0.5, tl*0.74, 0.0), vec3(4.9, tl*0.3, 7.4));
  float belly = sdEll(lp - vec3(0.3, tl*0.36, 0.0), vec3(4.2, tl*0.3, 5.7));
  float pelvis = sdEll(lp - vec3(-0.2, tl*0.05, 0.0), vec3(4.5, 4.8, 6.6));
  vec2 d = vec2(smin(smin(chest, belly, 3.5), pelvis, 3.0), 1.0);
  vec3 hd = uJ[2];
  vec3 hq = p - hd; vec3 hl = vec3(dot(hq, f), dot(hq, u), dot(hq, l));
  d = sun(d, vec2(sdTaper(p, sh + u*0.5, hd - u*3.0, 2.3, 2.1), 0.0), 1.2);
  d = sun(d, vec2(sdEll(hl, vec3(4.7, 5.6, 4.4)), 0.0), 1.0);
  // Shoulders, arms, hands
  d = sun(d, vec2(length(p - uJ[3]) - 3.3, 2.0), 2.2);
  d = sun(d, vec2(length(p - uJ[6]) - 3.3, 2.0), 2.2);
  d = sun(d, vec2(sdTaper(p, uJ[3], uJ[4], 2.7, 2.05), 3.0), 1.0);
  d = sun(d, vec2(sdTaper(p, uJ[6], uJ[7], 2.7, 2.05), 3.0), 1.0);
  d = sun(d, vec2(sdTaper(p, uJ[4], uJ[5], 2.0, 1.4), 4.0), 0.7);
  d = sun(d, vec2(sdTaper(p, uJ[7], uJ[8], 2.0, 1.4), 4.0), 0.7);
  d = sun(d, vec2(length(p - uJ[5]) - 1.75, 0.0), 0.6);
  d = sun(d, vec2(length(p - uJ[8]) - 1.75, 0.0), 0.6);
  // Legs, feet
  d = sun(d, vec2(sdTaper(p, uJ[9], uJ[10], 3.9, 2.6), 5.0), 2.4);
  d = sun(d, vec2(sdTaper(p, uJ[12], uJ[13], 3.9, 2.6), 5.0), 2.4);
  d = sun(d, vec2(sdTaper(p, uJ[10], uJ[11], 2.5, 1.6), 6.0), 0.8);
  d = sun(d, vec2(sdTaper(p, uJ[13], uJ[14], 2.5, 1.6), 6.0), 0.8);
  d = sun(d, vec2(sdTaper(p, uJ[11], uJ[15], 1.55, 1.15), 0.0), 0.6);
  d = sun(d, vec2(sdTaper(p, uJ[14], uJ[16], 1.55, 1.15), 0.0), 0.6);
  return d;
}

vec2 kit(vec3 p){
  vec2 d = vec2(1e5, 9.0);
  for (int i = 0; i < 12; i++) {
    if (i >= uNBox) break;
    vec3 q = p - uBoxC[i].xyz; float c = cos(uBoxC[i].w), s = sin(uBoxC[i].w);
    q = vec3(c*q.x + s*q.y, -s*q.x + c*q.y, q.z);
    d = un(d, vec2(sdBox(q, uBoxH[i].xyz, min(0.7, min(uBoxH[i].x, uBoxH[i].y)*0.9)), 9.0));
  }
  for (int i = 0; i < 8; i++) {
    if (i >= uNCap) break;
    d = un(d, vec2(sdTaper(p, uCapA[i].xyz, uCapB[i].xyz, uCapA[i].w, uCapA[i].w), uCapB[i].w));
  }
  for (int i = 0; i < 8; i++) {
    if (i >= uNCyl) break;
    d = un(d, vec2(sdCyl(p, uCylC[i].xyz, uCylA[i].xyz, uCylC[i].w, uCylA[i].w), 7.0));
  }
  for (int i = 0; i < 2; i++) {
    if (i >= uNTor) break;
    vec3 q = p - uTor[i].xyz; vec2 t = vec2(length(q.xy) - uTor[i].w, q.z);
    d = un(d, vec2(length(t) - 1.1, 7.0));
  }
  return d;
}

vec2 map(vec3 p){ return un(body(p), kit(p)); }
float mapD(vec3 p){ return map(p).x; }

vec3 normal(vec3 p){
  const vec2 e = vec2(0.02, -0.02);
  return normalize(e.xyy*mapD(p + e.xyy) + e.yyx*mapD(p + e.yyx) + e.yxy*mapD(p + e.yxy) + e.xxx*mapD(p + e.xxx));
}
float shadow(vec3 ro, vec3 rd){
  float res = 1.0, t = 0.3;
  for (int i = 0; i < 28; i++) {
    float h = mapD(ro + rd*t);
    res = min(res, 9.0*h/t);
    t += clamp(h, 0.35, 6.0);
    if (res < 0.01 || t > 90.0) break;
  }
  return clamp(res, 0.0, 1.0);
}
float occl(vec3 p, vec3 n){
  float o = 0.0, w = 1.0;
  for (int i = 1; i <= 4; i++) { float h = 0.9*float(i); o += w*(h - mapD(p + n*h)); w *= 0.6; }
  return clamp(1.0 - 0.32*o, 0.0, 1.0);
}
vec2 boxHit(vec3 ro, vec3 rd){
  vec3 inv = 1.0/rd; vec3 t0 = (uBMin - ro)*inv, t1 = (uBMax - ro)*inv;
  vec3 a = min(t0, t1), b = max(t0, t1);
  return vec2(max(max(a.x, a.y), a.z), min(min(b.x, b.y), b.z));
}
vec3 lin(vec3 c){ return c*c; }

void main(){
  vec2 uv = (2.0*gl_FragCoord.xy - uRes)/uRes.y;
  vec3 ww = normalize(uTgt - uCam), uu = normalize(cross(ww, vec3(0.0, 1.0, 0.0))), vv = cross(uu, ww);
  vec3 rd = normalize(uv.x*uu + uv.y*vv + 2.6*ww);
  vec3 ro = uCam;
  vec3 L = normalize(vec3(0.45, 0.9, 0.55));

  float tg = ro.y > 0.0 && rd.y < 0.0 ? -ro.y/rd.y : 1e9;
  vec2 bb = boxHit(ro, rd);
  float t = max(bb.x, 0.0), hitT = -1.0, mat = 0.0;
  if (bb.x < bb.y) {
    for (int i = 0; i < 90; i++) {
      vec2 h = map(ro + rd*t);
      if (h.x < 0.012*t*0.02 + 0.01) { hitT = t; mat = h.y; break; }
      t += h.x*0.92;
      if (t > bb.y) break;
    }
  }

  if (hitT < 0.0 || tg < hitT) {
    // Floor: only the shadow and a soft contact glow, so the card colour shows through.
    if (tg > 1e8) { gl_FragColor = vec4(0.0); return; }
    vec3 g = ro + rd*tg;
    float r = length(g.xz - uTgt.xz);
    float fade = 1.0 - smoothstep(14.0, 46.0, r);
    if (fade <= 0.0) { gl_FragColor = vec4(0.0); return; }
    float s = shadow(g + vec3(0.0, 0.05, 0.0), L);
    float o = occl(g, vec3(0.0, 1.0, 0.0));
    float dark = clamp((1.0 - s)*0.55 + (1.0 - o)*0.9, 0.0, 0.85)*fade;
    float glow = (1.0 - smoothstep(0.0, 30.0, r))*0.10;
    vec3 c = uAccent*glow;
    gl_FragColor = vec4(c, dark + glow);
    return;
  }

  vec3 p = ro + rd*hitT;
  vec3 n = normal(p);
  vec3 base = lin(vec3(0.85, 0.83, 0.79));
  float lit = 0.0;
  if (mat > 0.5 && mat < 6.5) {
    float m = mat;
    lit = m < 1.5 ? uLitA.x : m < 2.5 ? uLitA.y : m < 3.5 ? uLitA.z : m < 4.5 ? uLitB.x : m < 5.5 ? uLitB.y : uLitB.z;
  }
  if (lit > 0.5) base = lin(uAccent);
  float spec = 0.15, gloss = 16.0;
  if (mat > 6.5 && mat < 7.5) { base = lin(vec3(0.25, 0.27, 0.30)); spec = 0.9; gloss = 48.0; }
  else if (mat > 7.5 && mat < 8.5) { base = lin(vec3(0.62, 0.64, 0.68)); spec = 0.5; }
  else if (mat > 8.5) { base = lin(vec3(0.22, 0.235, 0.27)); spec = 0.25; }

  float dif = clamp(dot(n, L), 0.0, 1.0);
  float wrap = clamp(dot(n, L)*0.5 + 0.5, 0.0, 1.0);
  float sh = dif > 0.0 ? shadow(p + n*0.06, L) : 0.0;
  float ao = occl(p, n);
  vec3 V = -rd, H = normalize(L + V);
  float sp = pow(clamp(dot(n, H), 0.0, 1.0), gloss)*spec*sh;
  float fres = pow(1.0 - clamp(dot(n, V), 0.0, 1.0), 3.0);
  float sky = clamp(0.5 + 0.5*n.y, 0.0, 1.0);

  vec3 col = base*(1.15*dif*sh*vec3(1.0, 0.96, 0.9) + 0.28*wrap*ao + 0.22*sky*ao*vec3(0.75, 0.82, 1.0));
  col += sp*vec3(1.0);
  col += fres*ao*0.35*(lit > 0.5 ? lin(uAccent) : vec3(0.55, 0.62, 0.75));
  if (lit > 0.5) col += lin(uAccent)*0.22;
  col = sqrt(clamp(col, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
}`;

/* ---------------- WebGL plumbing ---------------- */

interface GL {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  loc: Record<string, WebGLUniformLocation | null>;
}

let ctx: GL | null | undefined;

function init(): GL | null {
  if (ctx !== undefined) return ctx;
  ctx = null;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', { premultipliedAlpha: false, alpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
    if (!gl) return null;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link');
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const loc: GL['loc'] = {};
    for (const n of ['uRes', 'uCam', 'uTgt', 'uJ', 'uLitA', 'uLitB', 'uCapA', 'uCapB', 'uNCap', 'uCylC', 'uCylA', 'uNCyl', 'uBoxC', 'uBoxH', 'uNBox', 'uTor', 'uNTor', 'uBMin', 'uBMax', 'uAccent']) {
      loc[n] = gl.getUniformLocation(prog, n);
    }
    canvas.addEventListener('webglcontextlost', () => { ctx = undefined; });
    ctx = { canvas, gl, loc };
  } catch (e) {
    console.warn('3D figures off:', e);
    ctx = null;
  }
  return ctx;
}

export const has3D = () => init() !== null;

/* ---------------- Scene building ---------------- */

const SH_W = 7.2;
const EL = 0.2;
const FOCAL = 2.6;
const HIP_W = 4.6;

/** 2D (x right, y down, ground 96) → 3D (X forward, Y up, Z to the figure's left/near side). */
const to3 = (p: V, z: number, x0 = 50): V3 => [p[0] - x0, GROUND - p[1], z];

interface Kit {
  boxes: { c: V3; h: V3; a: number }[];
  tori: { c: V3; R: number }[];
}

/** Turn the 2D scenery (benches, bars) into 3D boxes. */
function parsePath(d: string): { pts: V[]; closed: boolean; arc: boolean }[] {
  const out: { pts: V[]; closed: boolean; arc: boolean }[] = [];
  const tok = d.match(/[a-zA-Z]|-?\d*\.?\d+/g) ?? [];
  let cur: { pts: V[]; closed: boolean; arc: boolean } | null = null;
  let x = 0, y = 0, i = 0, cmd = '';
  const num = () => Number(tok[i++]);
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i]!)) cmd = tok[i++]!;
    switch (cmd) {
      case 'M': x = num(); y = num(); cur = { pts: [[x, y]], closed: false, arc: false }; out.push(cur); cmd = 'L'; break;
      case 'L': x = num(); y = num(); cur?.pts.push([x, y]); break;
      case 'l': x += num(); y += num(); cur?.pts.push([x, y]); break;
      case 'h': x += num(); cur?.pts.push([x, y]); break;
      case 'v': y += num(); cur?.pts.push([x, y]); break;
      case 'a': for (let k = 0; k < 7; k++) num(); if (cur) cur.arc = true; break;
      case 'z': case 'Z': if (cur) cur.closed = true; break;
      default: i++;
    }
  }
  return out;
}

const kitCache = new Map<string, Kit>();
export function kitFor(key: string, s: Scene): Kit {
  const hit = kitCache.get(key);
  if (hit) return hit;
  const boxes: Kit['boxes'] = [];
  const tori: Kit['tori'] = [];
  const front = s.view === 'front';
  const rails = key === 'dips';
  // Side-view scenes with a bar overhead: the bar runs sideways, like the front-view pull-up bar.
  const lateralBar = key === 'leg-raise';
  const postZ = rails ? [-10, 10] : key === 'cycle' ? [0] : [-6, 6];
  for (const d of s.scenery ?? []) {
    for (const sp of parsePath(d)) {
      if (sp.arc) {
        const [px, py] = sp.pts[0]!;
        // Wheels drawn as "Mx y a8 8 …": centre is 8 to the right.
        tori.push({ c: [px + 8 - 50, GROUND - py, 0], R: 7.2 });
        continue;
      }
      const P = sp.pts.map((p) => [p[0] - 50, GROUND - p[1]] as [number, number]);
      if (P.length < 2) continue;
      if (P.length === 2 || !sp.closed) {
        // A post or strut.
        const [a, b] = [P[0]!, P[P.length - 1]!];
        const c: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        for (const z of front ? [0] : postZ) boxes.push({ c: [c[0], c[1], z], h: [len, 0.7, 0.7], a: ang });
        continue;
      }
      // Slab: oriented box along its longest edge.
      let best = 0, ang = 0;
      for (let k = 0; k < P.length; k++) {
        const a = P[k]!, b = P[(k + 1) % P.length]!;
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l > best) { best = l; ang = Math.atan2(b[1] - a[1], b[0] - a[0]); }
      }
      const c = Math.cos(ang), sn = Math.sin(ang);
      let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
      for (const p of P) {
        const u = p[0] * c + p[1] * sn, v = -p[0] * sn + p[1] * c;
        u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
      }
      const uc = (u0 + u1) / 2, vc = (v0 + v1) / 2;
      const center: [number, number] = [uc * c - vc * sn, uc * sn + vc * c];
      const hu = (u1 - u0) / 2, hv = Math.max(0.6, (v1 - v0) / 2);
      if (front || lateralBar) boxes.push({ c: [0, center[1], center[0]], h: [1.2, hv, hu], a: 0 });
      else if (rails) for (const z of [-10, 10]) boxes.push({ c: [center[0], center[1], z], h: [hu, hv, 0.9], a: ang });
      // Benches are narrower than the shoulders (arms hang past them); a bike saddle is narrower still.
      else boxes.push({ c: [center[0], center[1], 0], h: [hu, hv, key === 'cycle' ? 2.4 : 5.2], a: ang });
    }
  }
  const k = { boxes: boxes.slice(0, 12), tori: tori.slice(0, 2) };
  kitCache.set(key, k);
  return k;
}

export interface Frame3D {
  J: V3[];
  caps: { a: V3; b: V3; r: number; mat: number }[];
  cyls: { c: V3; ax: V3; r: number; h: number }[];
}

const norm = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const addv = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Joint positions and props for one pose. */
export function frame3D(key: string, s: Scene, pose: Pose): Frame3D {
  const b = bones(pose, s.view);
  const front = s.view === 'front';
  let J: V3[];
  if (!front) {
    const at = (p: V, z: number) => to3(p, z);
    J = [
      at(b.hip, 0), at(b.shoulder, 0), at(b.head, 0),
      at(b.armN[0], SH_W), at(b.armN[1], SH_W + 0.8), at(b.armN[2], SH_W - 0.5),
      at(b.armF[0], -SH_W), at(b.armF[1], -SH_W - 0.8), at(b.armF[2], -SH_W + 0.5),
      at(b.legN[0], HIP_W), at(b.legN[1], HIP_W), at(b.legN[2], HIP_W),
      at(b.legF[0], -HIP_W), at(b.legF[1], -HIP_W), at(b.legF[2], -HIP_W),
    ];
  } else {
    // Front view: 2D x is sideways (Z); forward (X) is toward the viewer.
    const fwd = key === 'cable-fly' ? 16 : 0;
    const at = (p: V, x = 0): V3 => [x, GROUND - p[1], p[0] - 50];
    const reach = (p: V, k: number) => fwd * k * Math.max(0, 1 - Math.abs(p[0] - 50) / 26);
    J = [
      at(b.hip), at(b.shoulder), at(b.head),
      at(b.armN[0]), at(b.armN[1], reach(b.armN[1], 0.6)), at(b.armN[2], reach(b.armN[2], 1)),
      at(b.armF[0]), at(b.armF[1], reach(b.armF[1], 0.6)), at(b.armF[2], reach(b.armF[2], 1)),
      at(b.legN[0]), at(b.legN[1], 0.6), at(b.legN[2]),
      at(b.legF[0]), at(b.legF[1], 0.6), at(b.legF[2]),
    ];
  }
  // Lying flyes open out to the sides: the arm's reach moves from forward (X) to sideways (Z).
  if (key === 'fly') {
    for (const [root, side] of [[3, 1], [6, -1]] as const) {
      const sh = J[root]!;
      for (const k of [root + 1, root + 2]) {
        const p = J[k]!;
        J[k] = [sh[0], p[1], sh[2] + side * Math.abs(p[0] - sh[0])];
      }
    }
  }
  // Toes: forward from the ankle, square to the shin.
  const lat: V3 = [0, 0, 1];
  for (const [kn, an] of [[10, 11], [13, 14]] as const) {
    const d = norm(sub(J[an]!, J[kn]!));
    let f = norm(cross(lat, d));
    if (Math.abs(f[0]) < 0.2 && Math.abs(f[1]) < 0.2) f = [1, 0, 0];
    J.push(addv(addv(J[an]!, f, 4.2), d, 0.6));
  }

  const caps: Frame3D['caps'] = [];
  const cyls: Frame3D['cyls'] = [];
  const hN = J[5]!, hF = J[8]!;
  const handAxis: V3 = front ? [1, 0, 0] : [0, 0, 1];
  if (s.prop === 'db') {
    for (const h of [hN, hF]) {
      caps.push({ a: addv(h, handAxis, -3.4), b: addv(h, handAxis, 3.4), r: 0.75, mat: 7 });
      for (const k of [-3.9, 3.9]) cyls.push({ c: addv(h, handAxis, k), ax: handAxis, r: 2.5, h: 1.05 });
    }
  } else if (s.prop === 'bar') {
    const dir = norm(sub(hF, hN));
    const plated = ['rdl', 'barbell-row', 'hip-thrust'].includes(key);
    const ext = plated ? 17 : 4;
    caps.push({ a: addv(hN, dir, -ext), b: addv(hF, dir, ext), r: 0.7, mat: 7 });
    if (plated) for (const [h, k] of [[hN, -13.5], [hF, 13.5]] as const) cyls.push({ c: addv(h, dir, k), ax: dir, r: 8, h: 1.5 });
  } else if (s.prop === 'rope') {
    for (const h of [hN, hF]) caps.push({ a: h, b: addv(h, [0, -3.5, 0]), r: 0.9, mat: 8 });
  }
  if (s.cable) {
    const anc: V3 = front ? [0, GROUND - s.cable[1], s.cable[0] - 50] : [s.cable[0] - 50, GROUND - s.cable[1], 0];
    caps.push({ a: anc, b: anc, r: 1.6, mat: 7 });
    const anc2: V3 = front ? [0, anc[1], -anc[2]] : anc;
    caps.push({ a: anc, b: hN, r: 0.32, mat: 8 });
    caps.push({ a: anc2, b: hF, r: 0.32, mat: 8 });
    if (front) caps.push({ a: anc2, b: anc2, r: 1.6, mat: 7 });
  }
  return { J, caps: caps.slice(0, 8), cyls: cyls.slice(0, 8) };
}

/**
 * How deep the body sinks into benches, seats and bars (in figure units, 0 = clean), checked over
 * the whole movement with a simple capsule body. Hands and feet are left out: they're meant to hold
 * bars and stand on platforms.
 */
export function kitOverlap(key: string, s: Scene): { depth: number; part: string } {
  const kit = kitFor(key, s);
  const boxD = (p: V3, b: Kit['boxes'][number]) => {
    const x = p[0] - b.c[0], y = p[1] - b.c[1], z = p[2] - b.c[2];
    const c = Math.cos(b.a), sn = Math.sin(b.a);
    const q = [Math.abs(c * x + sn * y) - b.h[0], Math.abs(-sn * x + c * y) - b.h[1], Math.abs(z) - b.h[2]];
    const out = Math.hypot(Math.max(q[0]!, 0), Math.max(q[1]!, 0), Math.max(q[2]!, 0));
    return out + Math.min(Math.max(q[0]!, q[1]!, q[2]!), 0);
  };
  let depth = 0, part = '';
  for (let i = 0; i < 12; i++) {
    const f = frame3D(key, s, poseAt(s, (s.dur * i) / 12));
    const J = f.J;
    const segs: [string, V3, V3, number, number][] = [
      ['torso', J[0]!, J[1]!, 4.6, 1], ['head', J[2]!, J[2]!, 4.8, 1],
      ['upper arm', J[3]!, J[4]!, 2.3, 1], ['upper arm', J[6]!, J[7]!, 2.3, 1],
      ['thigh', J[9]!, J[10]!, 3.3, 1], ['thigh', J[12]!, J[13]!, 3.3, 1],
      ['shin', J[10]!, J[11]!, 2.1, 0.8], ['shin', J[13]!, J[14]!, 2.1, 0.8],
    ];
    for (const [name, a, b, r, upto] of segs) {
      for (let k = 0; k <= 10; k++) {
        const t = (k / 10) * upto;
        const p: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        for (const bx of kit.boxes) {
          const d = r - boxD(p, bx);
          if (d > depth) { depth = d; part = name; }
        }
      }
    }
  }
  return { depth, part };
}

/* Framing: bounds over the whole movement, so the camera never jumps. */
interface Framing { min: V3; max: V3; tgt: V3; dist: number; az: number; /** Camera distance that fits the figure from any side. */ spinDist: number }
const framing = new Map<string, Framing>();
function frameFor(key: string, s: Scene): Framing {
  const hit = framing.get(key);
  if (hit) return hit;
  const min: V3 = [1e9, 1e9, 1e9], max: V3 = [-1e9, -1e9, -1e9];
  const grow = (p: V3, r: number) => { for (let i = 0; i < 3; i++) { min[i] = Math.min(min[i]!, p[i]! - r); max[i] = Math.max(max[i]!, p[i]! + r); } };
  for (let i = 0; i < 16; i++) {
    const f = frame3D(key, s, poseAt(s, (s.dur * i) / 16));
    for (const j of f.J) grow(j, 7.5);
    for (const c of f.caps) { grow(c.a, c.r + 1); grow(c.b, c.r + 1); }
    for (const c of f.cyls) grow(c.c, c.r + 2);
  }
  for (const b of kitFor(key, s).boxes) grow(b.c, Math.hypot(...b.h) + 0.5);
  for (const t of kitFor(key, s).tori) grow(t.c, t.R + 1.5);
  min[1] = Math.max(min[1]!, -0.5);
  const tgt: V3 = [(min[0]! + max[0]!) / 2, (min[1]! + max[1]!) / 2 - 2, (min[2]! + max[2]!) / 2];
  const az = s.view === 'front' ? 0.95 : 0.58;
  // Pull the camera back until every corner of the movement's box (at either end of the sway) fits.
  const corners: V3[] = [];
  for (const x of [min[0]!, max[0]!]) for (const y of [min[1]!, max[1]!]) for (const z of [min[2]!, max[2]!]) corners.push([x, y, z]);
  const fits = (dist: number, swings: number[]) => {
    for (const sw of swings) {
      const a = az + sw;
      const cam: V3 = [tgt[0] + Math.sin(a) * Math.cos(EL) * dist, tgt[1] + Math.sin(EL) * dist, tgt[2] + Math.cos(a) * Math.cos(EL) * dist];
      const ww = norm(sub(tgt, cam)), uu = norm(cross(ww, [0, 1, 0])), vv = cross(uu, ww);
      for (const c of corners) {
        const d = sub(c, cam);
        const z = d[0] * ww[0] + d[1] * ww[1] + d[2] * ww[2];
        if (z <= 1) return false;
        const x = (d[0] * uu[0] + d[1] * uu[1] + d[2] * uu[2]) / z * FOCAL;
        const y = (d[0] * vv[0] + d[1] * vv[1] + d[2] * vv[2]) / z * FOCAL;
        if (Math.abs(x) > 0.94 || Math.abs(y) > 0.94) return false;
      }
    }
    return true;
  };
  const fit = (swings: number[]) => {
    let lo = 10, hi = 600;
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (fits(m, swings)) hi = m; else lo = m; }
    return hi;
  };
  const all = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);
  // The box is loose (limbs never fill its corners), so come in a touch.
  const f = { min, max, tgt, dist: fit([-0.32, 0, 0.32]) * 0.9, az, spinDist: fit(all) * 0.9 };
  framing.set(key, f);
  return f;
}

let accentCache: V3 | null = null;
function accent(): V3 {
  if (accentCache) return accentCache;
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim().split(/[\s,]+/).map(Number);
  accentCache = raw.length >= 3 && raw.every((n) => Number.isFinite(n)) ? [raw[0]! / 255, raw[1]! / 255, raw[2]! / 255] : [0.36, 0.78, 0.98];
  return accentCache;
}

export interface Lit { torso: boolean; shoulder: boolean; upper: boolean; fore: boolean; thigh: boolean; shin: boolean }

/**
 * Render a pose into `out` (a 2D canvas). `sway` turns the camera a little (radians).
 * Returns false when 3D isn't available.
 */
export function draw3D(out: HTMLCanvasElement, key: string, pose: Pose, lit: Lit, sway = 0, zoom = 1): boolean {
  const g = init();
  if (!g) return false;
  const s = SCENES[key] ?? SCENES.idle!;
  const { gl, canvas, loc } = g;
  const w = out.width, h = out.height;
  if (canvas.width < w || canvas.height < h) {
    canvas.width = Math.max(canvas.width, w);
    canvas.height = Math.max(canvas.height, h);
  }
  const fr = frameFor(key, s);
  const f = frame3D(key, s, pose);
  const kit = kitFor(key, s);
  const az = fr.az + sway, el = EL;
  const dist = fr.dist / zoom;
  const cam: V3 = [fr.tgt[0] + Math.sin(az) * Math.cos(el) * dist, fr.tgt[1] + Math.sin(el) * dist, fr.tgt[2] + Math.cos(az) * Math.cos(el) * dist];

  gl.viewport(0, 0, w, h);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform2f(loc.uRes!, w, h);
  gl.uniform3fv(loc.uCam!, cam);
  gl.uniform3fv(loc.uTgt!, fr.tgt);
  gl.uniform3fv(loc.uJ!, f.J.flat());
  gl.uniform3f(loc.uLitA!, +lit.torso, +lit.shoulder, +lit.upper);
  gl.uniform3f(loc.uLitB!, +lit.fore, +lit.thigh, +lit.shin);
  const pad = (arr: number[], n: number) => { while (arr.length < n) arr.push(0); return new Float32Array(arr); };
  gl.uniform4fv(loc.uCapA!, pad(f.caps.flatMap((c) => [...c.a, c.r]), 32));
  gl.uniform4fv(loc.uCapB!, pad(f.caps.flatMap((c) => [...c.b, c.mat]), 32));
  gl.uniform1i(loc.uNCap!, f.caps.length);
  gl.uniform4fv(loc.uCylC!, pad(f.cyls.flatMap((c) => [...c.c, c.r]), 32));
  gl.uniform4fv(loc.uCylA!, pad(f.cyls.flatMap((c) => [...c.ax, c.h]), 32));
  gl.uniform1i(loc.uNCyl!, f.cyls.length);
  gl.uniform4fv(loc.uBoxC!, pad(kit.boxes.flatMap((b) => [...b.c, b.a]), 48));
  gl.uniform4fv(loc.uBoxH!, pad(kit.boxes.flatMap((b) => [...b.h, 0]), 48));
  gl.uniform1i(loc.uNBox!, kit.boxes.length);
  gl.uniform4fv(loc.uTor!, pad(kit.tori.flatMap((t) => [...t.c, t.R]), 8));
  gl.uniform1i(loc.uNTor!, kit.tori.length);
  gl.uniform3fv(loc.uBMin!, fr.min);
  gl.uniform3fv(loc.uBMax!, fr.max);
  gl.uniform3fv(loc.uAccent!, accent());
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  const c2 = out.getContext('2d');
  if (!c2) return false;
  c2.clearRect(0, 0, w, h);
  // GL draws from the bottom-left of its (possibly larger) canvas.
  c2.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
  return true;
}

/** Zoom (below 1) that keeps the figure in frame from every side, for drag-to-spin. */
export function spinZoom(key: string): number {
  const s = SCENES[key] ?? SCENES.idle!;
  const f = frameFor(key, s);
  return f.dist / f.spinDist;
}

/* ---------------- Stills (thumbnails, share cards) ---------------- */

/** The pose shown in stills: the top (end) of the rep. */
const STILL_FRAME: Record<string, number> = { burpee: 4, skipping: 1, rower: 1 };
export function stillPose(key: string): Pose {
  const s = SCENES[key] ?? SCENES.idle!;
  const i = STILL_FRAME[key] ?? (s.mode === 'loop' ? 0 : s.frames.length - 1);
  return s.frames[i] ?? s.frames[0]!;
}

const stills = new Map<string, string>();
const queue: { id: string; run: () => void }[] = [];
let pumping = false;
function pump() {
  if (pumping) return;
  pumping = true;
  const step = () => {
    const job = queue.shift();
    if (!job) { pumping = false; return; }
    job.run();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** A cached still as a data URL (rendered one per frame so long lists stay smooth). */
export function stillURL(id: string, key: string, lit: Lit, px: number, cb: (url: string | null) => void): () => void {
  const k = `${id}|${px}`;
  const hit = stills.get(k);
  if (hit) { cb(hit); return () => {}; }
  let live = true;
  queue.push({
    id: k,
    run: () => {
      if (!live) return;
      const done = stills.get(k);
      if (done) { cb(done); return; }
      const cv = document.createElement('canvas');
      cv.width = cv.height = px;
      if (!draw3D(cv, key, stillPose(key), lit, 0, 1.12)) { cb(null); return; }
      const url = cv.toDataURL('image/png');
      stills.set(k, url);
      cb(url);
    },
  });
  pump();
  return () => { live = false; };
}

/** A still drawn straight onto a canvas of any size (for the PR card). */
export function stillCanvas(key: string, lit: Lit, px: number): HTMLCanvasElement | null {
  const cv = document.createElement('canvas');
  cv.width = cv.height = px;
  return draw3D(cv, key, stillPose(key), lit, 0) ? cv : null;
}
