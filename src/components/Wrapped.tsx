import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../lib/store';
import { periodLabel, periodsWithData, samePeriod, wrappedDue, wrapStats, type Period } from '../lib/wrapped';
import { CARDS, fontsReady, renderCard, toBlob } from '../lib/wrappedCanvas';
import { Icon } from './Icon';

const keyOf = (p: Period) => (p.kind === 'year' ? `${p.year}` : `${p.year}-${String(p.month + 1).padStart(2, '0')}`);
const fileName = (p: Period, i: number) => `leanlog-wrapped-${keyOf(p)}-${i + 1}-${CARDS[i]!.key}.png`;

/** Full-screen viewer for the three Wrapped cards, with share and save. */
export function WrappedViewer({ today, initial, onClose }: { today: string; initial?: Period | null; onClose: () => void }) {
  const { logs } = useStore();
  const periods = useMemo(() => periodsWithData(logs), [logs]);
  const [period, setPeriod] = useState<Period | null>(() => initial ?? periods[0] ?? null);
  const [urls, setUrls] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const canvases = useRef<HTMLCanvasElement[]>([]);
  const strip = useRef<HTMLDivElement>(null);
  const stats = useMemo(() => (period ? wrapStats(logs, period, today) : null), [logs, period, today]);

  useEffect(() => {
    if (!stats) return;
    let live = true;
    void fontsReady().then(() => {
      if (!live) return;
      canvases.current = CARDS.map((_, i) => renderCard(i, stats));
      setUrls(canvases.current.map((c) => c.toDataURL('image/jpeg', 0.9)));
    });
    return () => { live = false; };
  }, [stats]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const go = (i: number) => {
    const el = strip.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
  };

  const files = async () => {
    const blobs = await Promise.all(canvases.current.map(toBlob));
    return blobs.map((b, i) => new File([b], fileName(period!, i), { type: 'image/png' }));
  };

  const save = async (only?: number) => {
    if (!period) return;
    const fs = await files();
    for (const [i, f] of fs.entries()) {
      if (only !== undefined && i !== only) continue;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(f);
      a.download = f.name;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }
    setNote(only !== undefined ? 'Card saved.' : 'All 3 cards saved.');
  };

  const share = async () => {
    if (!period || !stats) return;
    setBusy(true);
    setNote('');
    try {
      const fs = await files();
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
      const data: ShareData = { files: fs, title: `My ${stats.label} on Lean Log`, text: `${stats.workouts} workouts · ${stats.archetype.title} 💪 #LeanLogWrapped` };
      if (nav.share && nav.canShare?.({ files: fs })) await nav.share(data);
      else await save();
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') setNote("Couldn't open sharing. Saving the cards instead.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-black text-white" role="dialog" aria-modal="true" aria-label="Lean Log Wrapped">
      <div className="flex items-center gap-2 px-3 pt-2" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 8px)' }}>
        <button type="button" onClick={onClose} className="btn-quiet !text-white" aria-label="Close Wrapped"><Icon name="close" size={22} /></button>
        <div className="flex-1 overflow-x-auto no-scrollbar">
          <div className="flex gap-2 py-1">
            {periods.map((p) => {
              const on = period && samePeriod(p, period);
              return (
                <button
                  key={keyOf(p)}
                  type="button"
                  aria-pressed={!!on}
                  onClick={() => { setPeriod(p); setPage(0); go(0); }}
                  className={`h-9 shrink-0 rounded-full border px-3.5 text-[13px] font-semibold ${on ? 'border-white bg-white text-black' : 'border-white/25 text-white/80'}`}
                >
                  {p.kind === 'year' ? `${p.year} · Year` : periodLabel(p).replace(/ \d{4}$/, (y) => (p.year === Number(today.slice(0, 4)) ? '' : y))}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {!stats ? (
        <div className="flex flex-1 items-center justify-center px-8 text-center text-white/70">Log a workout and your Wrapped will show up here.</div>
      ) : (
        <>
          <div
            ref={strip}
            className="no-scrollbar flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto"
            onScroll={(e) => setPage(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
          >
            {CARDS.map((card, i) => (
              <div key={card.key} className="flex w-full shrink-0 snap-center items-center justify-center px-4 py-3">
                {urls[i] ? (
                  <img src={urls[i]} alt={`${card.title} card for ${stats.label}`} className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl" style={{ aspectRatio: '9 / 16' }} />
                ) : (
                  <div className="aspect-[9/16] h-full max-w-full animate-pulse rounded-2xl bg-white/10" />
                )}
              </div>
            ))}
          </div>
          <div className="safe-bottom px-4 pb-4">
            <div className="mb-3 flex items-center justify-center gap-2">
              {CARDS.map((c, i) => (
                <button key={c.key} type="button" onClick={() => go(i)} aria-label={`Card ${i + 1}: ${c.title}`} aria-current={page === i}
                  className={`h-2 rounded-full transition-all ${page === i ? 'w-7 bg-white' : 'w-2 bg-white/35'}`} />
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => void share()} disabled={busy || !urls.length} className="h-12 flex-1 rounded-full bg-white text-[15px] font-bold text-black disabled:opacity-50">
                {busy ? 'Getting ready…' : 'Share all 3'}
              </button>
              <button type="button" onClick={() => void save(page)} disabled={!urls.length} className="flex h-12 items-center gap-1.5 rounded-full border border-white/30 px-4 text-[15px] font-semibold disabled:opacity-50" aria-label="Save this card">
                <Icon name="download" size={18} /> Save
              </button>
            </div>
            <p className="mt-2 min-h-[18px] text-center text-[12.5px] text-white/60" aria-live="polite">{note}</p>
          </div>
        </>
      )}
    </div>
  );
}

const SEEN = 'leanlog.wrappedSeen';

/** Banner on Today at month end / start of month (and year end) that opens the viewer. */
export function WrappedBanner({ today }: { today: string }) {
  const { logs } = useStore();
  const due = wrappedDue(today);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(() => {
    try { return !!due && localStorage.getItem(SEEN) === keyOf(due); } catch { return false; }
  });
  const has = useMemo(() => !!due && wrapStats(logs, due, today).workouts > 0, [logs, due, today]);
  if (!due || !has) return null;
  const dismiss = () => {
    setHidden(true);
    try { localStorage.setItem(SEEN, keyOf(due)); } catch { /* ignore */ }
  };
  return (
    <>
      {!hidden && (
        <div className="relative mt-4 overflow-hidden rounded-2xl border border-cal/40 bg-[repeating-linear-gradient(135deg,rgb(var(--cal)/0.10)_0_14px,transparent_14px_28px)] p-4">
          <div className="eyebrow !text-cal">Lean Log Wrapped</div>
          <div className="display mt-1 text-[26px] font-bold leading-none">Your {due.kind === 'year' ? `${due.year}` : periodLabel(due).split(' ')[0]} in 3 cards</div>
          <p className="mt-1 text-[13px] text-muted">Workouts, top lifts and your gym personality. Ready to share.</p>
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn-primary !min-h-[42px] flex-1" onClick={() => setOpen(true)}>See my Wrapped</button>
            <button type="button" className="btn-quiet !min-h-[42px]" onClick={dismiss}>Later</button>
          </div>
        </div>
      )}
      {open && <WrappedViewer today={today} initial={due} onClose={() => { setOpen(false); dismiss(); }} />}
    </>
  );
}

/** Profile entry: always available. */
export function WrappedButton({ today }: { today: string }) {
  const [open, setOpen] = useState(false);
  const due = wrappedDue(today);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="mt-6 flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-4 text-left hover:bg-raised">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cal/15 text-cal"><Icon name="trophy" size={22} /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">Wrapped</span>
          <span className="block text-[13px] text-muted">Your month or year in 3 shareable cards</span>
        </span>
        <span className="text-[13px] font-semibold text-accent">Open</span>
      </button>
      {open && <WrappedViewer today={today} initial={due} onClose={() => setOpen(false)} />}
    </>
  );
}
