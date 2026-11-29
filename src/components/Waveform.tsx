import { useEffect, useRef } from 'react';
import { micLevels } from '../lib/speech';

const BARS = 24;
/** Taller in the middle, like a voice envelope. */
const ENVELOPE = Array.from({ length: BARS }, (_, i) => 0.35 + 0.65 * Math.sin((Math.PI * (i + 0.5)) / BARS));

/**
 * Bars that move with your voice while listening. Uses real mic loudness where the browser allows
 * a second mic reader (desktop); on phones it follows speech activity from the recognizer.
 * Updates the DOM directly each frame, so it never re-renders React.
 */
export function Waveform({ active, speaking }: { active: boolean; speaking: () => boolean }) {
  const bars = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let alive = true;
    let mic: { read(): number[]; stop(): void } | null = null;
    const cur = new Array<number>(BARS).fill(0.08);
    const target = new Array<number>(BARS).fill(0.08);
    let lastPick = 0;
    void micLevels(BARS).then((m) => {
      if (alive) mic = m;
      else m?.stop();
    });

    const frame = (t: number) => {
      if (mic) {
        const lv = mic.read();
        for (let i = 0; i < BARS; i++) target[i] = Math.max(0.07, Math.min(1, (lv[i] ?? 0) * 1.6 * (ENVELOPE[i] ?? 1) + 0.05));
      } else if (t - lastPick > 85) {
        lastPick = t;
        const talking = speaking();
        for (let i = 0; i < BARS; i++) {
          const e = ENVELOPE[i] ?? 1;
          target[i] = talking ? e * (0.3 + Math.random() * 0.7) : 0.07 + e * 0.06 * (1 + Math.sin(t / 260 + i * 0.6));
        }
      }
      for (let i = 0; i < BARS; i++) {
        const c = cur[i] ?? 0;
        const g = target[i] ?? 0;
        cur[i] = c + (g - c) * (g > c ? 0.45 : 0.18); // rise fast, fall slowly
        const el = bars.current[i];
        if (el) el.style.transform = `scaleY(${(cur[i] ?? 0).toFixed(3)})`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      mic?.stop();
    };
  }, [active, speaking]);

  return (
    <span className="flex h-7 items-center gap-[3px]" aria-hidden>
      {Array.from({ length: BARS }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            bars.current[i] = el;
          }}
          className="h-7 w-[3px] origin-center rounded-full bg-white will-change-transform"
          style={{ transform: 'scaleY(0.08)' }}
        />
      ))}
    </span>
  );
}
