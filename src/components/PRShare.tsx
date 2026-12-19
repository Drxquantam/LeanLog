import { useEffect, useState } from 'react';
import { fontsReady, toBlob } from '../lib/wrappedCanvas';
import { renderPR, setText, type PRCardData } from '../lib/prCanvas';
import { prGain } from '../lib/pr';
import { Icon } from './Icon';

/** Full-screen PR card with Share (WhatsApp, Instagram…) and Save. */
export function PRShare({ data, onClose }: { data: PRCardData; onClose: () => void }) {
  const [url, setUrl] = useState('');
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const file = `leanlog-pr-${data.exerciseId}-${data.date}.png`;
  const caption = `New PR 💪 ${data.name}: ${setText(data.pr)} (${prGain(data.pr)})${data.weeks > 1 ? ` · ${data.weeks}-week streak` : ''} #LeanLog`;

  useEffect(() => {
    let live = true;
    void fontsReady().then(() => {
      if (!live) return;
      const cv = renderPR(data);
      setCanvas(cv);
      setUrl(cv.toDataURL('image/jpeg', 0.9));
    });
    return () => { live = false; };
  }, [data]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const save = async () => {
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(await toBlob(canvas));
    a.download = file;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    setNote('Card saved.');
  };

  const share = async () => {
    if (!canvas) return;
    setBusy(true);
    setNote('');
    try {
      const f = new File([await toBlob(canvas)], file, { type: 'image/png' });
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
      if (nav.share && nav.canShare?.({ files: [f] })) await nav.share({ files: [f], text: caption });
      else {
        await save();
        try { await navigator.clipboard.writeText(caption); setNote('Card saved and caption copied. Paste it in WhatsApp.'); } catch { /* clipboard blocked */ }
      }
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') setNote("Couldn't open sharing. Use Save instead.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-black text-white" role="dialog" aria-modal="true" aria-label={`PR card for ${data.name}`}>
      <div className="flex items-center gap-2 px-3" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 8px)' }}>
        <button type="button" onClick={onClose} className="btn-quiet !text-white" aria-label="Close PR card"><Icon name="close" size={22} /></button>
        <span className="flex-1 text-[15px] font-semibold">New PR · {data.name}</span>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center px-4 py-3">
        {url ? (
          <img src={url} alt={`PR card: ${data.name} ${setText(data.pr)}`} className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl" style={{ aspectRatio: '9 / 16' }} />
        ) : (
          <div className="aspect-[9/16] h-full max-w-full animate-pulse rounded-2xl bg-white/10" />
        )}
      </div>
      <div className="safe-bottom px-4 pb-4">
        <div className="flex gap-2">
          <button type="button" onClick={() => void share()} disabled={busy || !url} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-white text-[15px] font-bold text-black disabled:opacity-50">
            <Icon name="share" size={18} /> {busy ? 'Getting ready…' : 'Share'}
          </button>
          <button type="button" onClick={() => void save()} disabled={!url} className="flex h-12 items-center gap-1.5 rounded-full border border-white/30 px-4 text-[15px] font-semibold disabled:opacity-50" aria-label="Save card">
            <Icon name="download" size={18} /> Save
          </button>
        </div>
        <p className="mt-2 min-h-[18px] text-center text-[12.5px] text-white/60" role="status">{note}</p>
      </div>
    </div>
  );
}
