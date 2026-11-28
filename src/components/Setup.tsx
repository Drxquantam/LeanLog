import { useState } from 'react';
import { useStore } from '../lib/store';
import { ROTATION, TEMPLATES, anchorFrom, cleanOffDays } from '../lib/program';
import { addDays, diffDays, dowLong, fmtShort, weekdayMon } from '../lib/date';
import type { TemplateId } from '../lib/types';
import { Icon } from './Icon';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const PARTS: { label: string; ids: [TemplateId, TemplateId] }[] = [
  { label: 'Chest & Shoulders', ids: ['CS-A', 'CS-B'] },
  { label: 'Back & Biceps', ids: ['BB-A', 'BB-B'] },
  { label: 'Legs & Triceps', ids: ['LT-A', 'LT-B'] },
];

/** The next `n` days with the workout each would get if the rotation starts at `slot` on the first gym day. */
function preview(today: string, off: number[], slot: number, n: number): { date: string; id: TemplateId }[] {
  const closed = new Set(off);
  const out: { date: string; id: TemplateId }[] = [];
  let k = 0;
  for (let i = 0; i < n; i++) {
    const date = addDays(today, i);
    if (closed.has(weekdayMon(date))) out.push({ date, id: 'REST' });
    else out.push({ date, id: ROTATION[(slot + k++) % ROTATION.length] ?? 'CS-A' });
  }
  return out;
}

/**
 * First-run questions (also reachable from Settings): which days the gym is shut, and which workout
 * is due today. The rotation then runs Chest → Back → Legs from there, A then B.
 */
export function Setup({ today, onClose }: { today: string; onClose?: () => void }) {
  const { settings, updateSettings } = useStore();
  const editing = Boolean(onClose);
  const [name, setName] = useState(settings.name === 'Athlete' ? '' : settings.name);
  const [off, setOff] = useState<number[]>(editing ? settings.offDays : []);
  const [slot, setSlot] = useState<number | null>(null);

  const first = anchorFrom(today, off);
  const firstLabel = first === today ? 'today' : diffDays(today, first) === 1 ? 'tomorrow' : dowLong(first);
  const toggleDay = (d: number) => setOff((o) => (o.includes(d) ? o.filter((x) => x !== d) : o.length >= 3 ? o : [...o, d].sort()));

  const save = () => {
    if (slot === null) return;
    const offDays = cleanOffDays(off);
    updateSettings({
      name: name.trim() || settings.name,
      offDays,
      startSlot: slot,
      rotationStart: anchorFrom(today, offDays),
      setupDone: true,
    });
    onClose?.();
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="setup-h" className="fixed inset-0 z-50 overflow-y-auto bg-bg fade-enter">
      <div className="mx-auto max-w-[560px] px-4 sm:px-6 pb-16 safe-top">
        <div className="pt-4 h-[52px] flex items-center justify-between">
          <span className="eyebrow">{editing ? 'Gym schedule' : 'Welcome to Lean Log'}</span>
          {onClose && (
            <button type="button" className="btn-quiet !px-2 -mr-2" onClick={onClose} aria-label="Close without changing">
              <Icon name="close" />
            </button>
          )}
        </div>
        <h1 id="setup-h" className="display text-[34px] leading-[1] font-bold tracking-tight">
          {editing ? 'Reset your rotation' : 'Let’s match your gym'}
        </h1>
        <p className="mt-2 text-[14px] text-muted">
          Workouts rotate Chest → Back → Legs, then the B versions, one per gym day. Tell us where you are in it.
        </p>

        {!editing && (
          <section className="mt-7">
            <label htmlFor="setup-name" className="eyebrow block mb-2">Your name (for the gym card)</label>
            <input id="setup-name" className="field" value={name} maxLength={40} placeholder="Athlete" onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
          </section>
        )}

        <section className="mt-7" aria-labelledby="off-h">
          <h2 id="off-h" className="eyebrow mb-1">Which days is your gym off?</h2>
          <p className="mb-3 text-[13px] text-muted">These are always rest days. Pick up to 3, or none if it’s open every day.</p>
          <div className="grid grid-cols-7 gap-1.5">
            {DAYS.map((d, i) => {
              const on = off.includes(i);
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleDay(i)}
                  className={`h-11 rounded-xl text-[13px] font-semibold transition-colors ${on ? 'bg-accent text-on-accent' : 'bg-raised text-muted hover:text-fg'}`}
                >
                  {d}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[12.5px] text-faint">{off.length === 0 ? 'No off days: open all week.' : `Rest every ${off.map((d) => DAYS[d]).join(', ')}.`}</p>
        </section>

        <section className="mt-7" aria-labelledby="start-h">
          <h2 id="start-h" className="eyebrow mb-1">What are you training {firstLabel}?</h2>
          <p className="mb-3 text-[13px] text-muted">
            {first === today ? 'If your friends are on leg day today, pick Legs.' : `Today is your gym’s day off, so this is for ${fmtShort(first)}.`} New here? Start with Chest A.
          </p>
          <div className="space-y-2">
            {PARTS.map((part) => (
              <div key={part.label} className="flex items-center gap-2">
                <span className="w-[132px] shrink-0 text-[14px] font-medium">{part.label}</span>
                {part.ids.map((id) => {
                  const i = ROTATION.indexOf(id);
                  const on = slot === i;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={on}
                      aria-label={TEMPLATES[id].name}
                      onClick={() => setSlot(i)}
                      className={`h-11 flex-1 rounded-xl text-[14px] font-semibold transition-colors ${on ? 'bg-accent text-on-accent' : 'bg-raised text-muted hover:text-fg'}`}
                    >
                      Day {id.slice(-1)}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </section>

        {slot !== null && (
          <section className="mt-7" aria-labelledby="prev-h">
            <h2 id="prev-h" className="eyebrow mb-2">Your next week</h2>
            <ul className="card divide-y divide-line/70">
              {preview(today, off, slot, 7).map(({ date, id }) => (
                <li key={date} className="flex items-center gap-3 px-4 py-2.5 text-[14px]">
                  <span className="w-[92px] text-muted">{date === today ? 'Today' : fmtShort(date)}</span>
                  <span className={id === 'REST' ? 'text-faint' : 'font-medium'}>{id === 'REST' ? 'Rest · gym off' : TEMPLATES[id].name}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[12.5px] text-faint">Miss a day and that workout waits for you; skip it and the rotation moves on.</p>
          </section>
        )}

        <button type="button" className="btn-primary mt-8 w-full" disabled={slot === null} onClick={save} style={slot === null ? { opacity: 0.5 } : undefined}>
          {slot === null ? 'Pick today’s workout' : editing ? 'Save and restart rotation' : 'Start'}
        </button>
        {editing && <p className="mt-2 text-center text-[12.5px] text-faint">Days you already trained keep their workout.</p>}
      </div>
    </div>
  );
}
