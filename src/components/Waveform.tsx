import { useEffect, useRef } from 'react';
import { micLevels } from '../lib/speech';

const BARS = 24;
/** Taller in the middle, like a voice envelope. */
const ENVELOPE = Array.from({ length: BARS }, (_, i) => 0.3 + 0.7 * Math.sin((Math.PI * (i + 0.5)) / BARS));
const MIN = 0.12; // a quiet bar is a dot, never invisible

/**
 * Bars that move with your voice while listening. Reads real mic loudness where the browser lets a
 * second reader share the mic (desktop, most Android phones). When that isn't possible, or the mic
 * reads flat because the speech engine owns it, the bars follow the recognizer hearing speech.
 * Updates the DOM directly each frame, so it never re-renders React.
 */
export function Waveform({ active, speaking }: { active: boolean; speaking: () => boolean }) {
  const bars = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let alive = true;
    let mic: { read(): number[]; stop(): void } | null = null;
    let micPeakAt = 0; // last time the mic showed real sound
    const cur = new Array<number>(BARS).fill(MIN);
    const target = new Array<number>(BARS).fill(MIN);
    let lastPick = 0;
    // Let the speech engine grab the mic first; then try to listen alongside it.
    const wait = window.setTimeout(() => {
      void micLevels(BARS).then((m) => {
        if (alive) {
          mic = m;
          micPeakAt = performance.now();
        } else m?.stop();
      });
    }, 250);

    const frame = (t: number) => {
      const lv = mic ? mic.read() : null;
      const loud = lv ? Math.max(...lv) : 0;
      if (loud > 0.08) micPeakAt = t;
      // Mic is silent while the recognizer clearly hears speech: it isn't really sharing the mic.
      const micUsable = lv !== null && !(speaking() && t - micPeakAt > 900);
      if (micUsable && lv) {
        for (let i = 0; i < BARS; i++) {
          const e = ENVELOPE[i] ?? 1;
          const idle = MIN + e * 0.05 * (1 + Math.sin(t / 240 - i * 0.55));
          target[i] = Math.max(idle, Math.min(1, (lv[i] ?? 0) * 1.8 * e + 0.04));
        }
      } else if (t - lastPick > 90) {
        lastPick = t;
        const talking = speaking();
        for (let i = 0; i < BARS; i++) {
          const e = ENVELOPE[i] ?? 1;
          target[i] = talking
            ? Math.max(MIN, e * (0.35 + Math.random() * 0.65))
            : MIN + e * 0.09 * (1 + Math.sin(t / 240 - i * 0.55)); // a slow travelling ripple
        }
      }
      for (let i = 0; i < BARS; i++) {
        const c = cur[i] ?? MIN;
        const g = target[i] ?? MIN;
        cur[i] = c + (g - c) * (g > c ? 0.5 : 0.16); // rise fast, fall slowly
        const el = bars.current[i];
        if (el) el.style.transform = `scaleY(${(cur[i] ?? MIN).toFixed(3)})`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      alive = false;
      window.clearTimeout(wait);
      cancelAnimationFrame(raf);
      mic?.stop();
    };
  }, [active, speaking]);

  return (
    <span className="flex h-8 items-center gap-[3px]" aria-hidden>
      {Array.from({ length: BARS }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            bars.current[i] = el;
          }}
          className="h-8 w-[3px] origin-center rounded-full bg-white will-change-transform"
          style={{ transform: `scaleY(${MIN})` }}
        />
      ))}
    </span>
  );
}
