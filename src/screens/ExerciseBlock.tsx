import { memo, useEffect, useMemo, useState } from 'react';
import type { Baseline, LogDay, Prescription, SetEntry } from '../lib/types';
import { fmtMinutes, fmtPace, fmtSetFor, getExercise, isCardio, isTimed } from '../lib/program';
import { MuscleSheet, MuscleThumb } from '../components/MuscleSheet';
import { ExerciseAnim } from '../components/ExerciseAnim';
import { PRShare } from '../components/PRShare';
import { prInfo } from '../lib/pr';
import { useStore } from '../lib/store';
import { weeklyStreak } from '../lib/weekly';
import { fmtKg, isLogged } from '../lib/calc';
import type { PRInfo } from '../lib/pr';
import { sessionsFor } from '../lib/logs';
import { fmtShort } from '../lib/date';
import { NumField } from '../components/ui';
import { Icon } from '../components/Icon';

interface Props {
  date: string;
  p: Prescription;
  sets: SetEntry[] | undefined;
  logs: LogDay[];
  baseline: Baseline | undefined;
  onChange: (exerciseId: string, sets: SetEntry[]) => void;
  onSetLogged: () => void;
  /** Shows an edit button that opens the exercise editor for this workout. */
  onEdit?: (exerciseId: string) => void;
  /** Voice logging fills this exercise next. */
  focused?: boolean;
  /** Shows a remove button (for exercises logged outside the plan). */
  onRemove?: (exerciseId: string) => void;
}

function ExerciseBlockInner({ date, p, sets: stored, logs, baseline, onChange, onSetLogged, onEdit, focused, onRemove }: Props) {
  const [activeRow, setActiveRow] = useState<number | null>(null);
  const [bodyOpen, setBodyOpen] = useState(false);
  const ex = getExercise(p.exerciseId);
  const timed = isTimed(p.exerciseId);
  const bw = ex?.bodyweight === true;
  const cardio = isCardio(p.exerciseId);
  const [addKg, setAddKg] = useState(false);
  const name = ex?.name ?? p.exerciseId;
  const earlier = useMemo(() => sessionsFor(logs, p.exerciseId, date), [logs, p.exerciseId, date]);
  const last = earlier[earlier.length - 1] ?? null;
  const rows: SetEntry[] = stored ?? Array.from({ length: p.sets }, () => ({ w: null, r: null }));
  const loggedCount = rows.filter(isLogged).length;
  const pr = useMemo(() => prInfo(p.exerciseId, rows, earlier), [p.exerciseId, rows, earlier]);
  const [sharing, setSharing] = useState(false);
  // Bodyweight moves log reps only; the kg column comes back for weighted pull-ups/dips or when asked.
  const showKg = !cardio && (!bw || addKg || rows.some((x) => (x.w ?? 0) > 0) || (last?.sets.some((x) => (x.w ?? 0) > 0) ?? false));
  const cols = cardio ? 'grid-cols-[34px_1fr_1fr_auto]' : showKg ? 'grid-cols-[34px_1fr_1fr]' : 'grid-cols-[34px_1fr]';

  const placeholder = (i: number): SetEntry | null => {
    if (last) return last.sets[i] ?? last.sets[last.sets.length - 1] ?? null;
    if (baseline) return { w: baseline.w, r: baseline.r };
    return null;
  };

  const write = (next: SetEntry[]) => onChange(p.exerciseId, next);

  const setAt = (i: number, patch: Partial<SetEntry>) => {
    const next = rows.map((s) => ({ ...s }));
    const cur = next[i];
    if (!cur) return;
    const wasLogged = isLogged(cur);
    Object.assign(cur, patch);
    // Entering reps on a row with no weight adopts the hinted weight, like a paper log.
    if (patch.r !== undefined && cur.w === null && !bw) {
      const ph = placeholder(i);
      if (ph?.w != null && ph.w > 0) cur.w = ph.w;
    }
    write(next);
    if (!wasLogged && isLogged(cur)) onSetLogged();
  };

  const hint = last
    ? `Last: ${last.sets.map((s) => fmtSetFor(p.exerciseId, s)).join(', ')} on ${fmtShort(last.date)}`
    : baseline
      ? `Start: ${fmtKg(baseline.w)} kg × ${baseline.r}`
      : 'First session. Your numbers become next time’s hints.';

  const unit = cardio ? 'min' : timed ? 'sec' : 'reps';
  const headId = `ex-${p.exerciseId}`;

  return (
    <section id={`block-${p.exerciseId}`} aria-labelledby={headId} className={`py-5 hairline first:border-t-0 scroll-mt-24 transition-colors ${focused ? 'bg-accent/[0.06] shadow-[inset_3px_0_0_rgb(var(--accent))]' : ''}`}>
      <div className="flex items-start justify-between gap-3 px-4 sm:px-6">
        <button type="button" onClick={() => setBodyOpen(true)} className="-ml-1 h-[60px] w-[60px] shrink-0 rounded-2xl bg-raised/70 p-0.5 hover:bg-raised" aria-label={`Show how to do ${name}`}>
          <ExerciseAnim exerciseId={p.exerciseId} className="h-full w-full" label={false} />
        </button>
        <div className="min-w-0 flex-1">
          <h3 id={headId} className="text-[16.5px] font-semibold leading-snug">{name}</h3>
          <MuscleThumb exerciseId={p.exerciseId} onOpen={() => setBodyOpen(true)} />
          <p className="mt-0.5 text-[13px] text-muted leading-snug">{hint}</p>
          {pr && (
            <button type="button" onClick={() => setSharing(true)} className="mt-1.5 chip !border-accent/60 !bg-accent/10 !text-accent !h-7 !px-2.5 text-[12px] font-semibold hover:!bg-accent/20" aria-label={`New personal record on ${name}. Share PR card`}>
              <Icon name="trophy" size={14} /> New PR · Share <Icon name="share" size={13} />
            </button>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
          <span className="chip !h-6 !px-2 text-[12px]" aria-label={`Target ${p.sets} sets of ${p.target}`}>
            {p.sets} × {p.target}
          </span>
          {onEdit && (
            <button type="button" onClick={() => onEdit(p.exerciseId)} className="-mr-2 grid h-10 w-10 place-items-center rounded-xl text-muted hover:bg-raised hover:text-fg" aria-label={`Edit ${name}`}>
              <Icon name="edit" size={18} />
            </button>
          )}
          {onRemove && (
            <button type="button" onClick={() => onRemove(p.exerciseId)} className="-mr-2 grid h-10 w-10 place-items-center rounded-xl text-muted hover:bg-raised hover:text-fg" aria-label={`Remove ${name} from this day`}>
              <Icon name="close" size={18} />
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 px-4 sm:px-6" role="group" aria-label={`${name} sets`}>
        <div className={`grid ${cols} gap-2 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-faint`} aria-hidden>
          <span className="text-center">{cardio ? 'Run' : 'Set'}</span>
          {cardio ? (
            <>
              <span className="pl-1">Minutes</span>
              <span className="pl-1">km (optional)</span>
              <span className="w-12" />
            </>
          ) : (
            <>
              {showKg && <span className="pl-1">{bw ? '+ kg' : 'kg'}</span>}
              <span className="pl-1">{bw && !timed ? 'reps (bodyweight)' : unit}</span>
            </>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          {rows.map((s, i) => {
            const ph = placeholder(i);
            const done = isLogged(s);
            const base = s.w ?? (ph?.w != null && ph.w > 0 ? ph.w : bw ? 0 : 20);
            const picks = [-5, -2.5, 0, 2.5, 5].map((d) => base + d).filter((w) => w >= 0 && (w > 0 || bw));
            return (
              <div key={i}>
              {cardio ? (
                <CardioRow
                  index={i}
                  name={name}
                  storeKey={`${date}.${p.exerciseId}.${i}`}
                  set={s}
                  hint={ph}
                  done={done}
                  onChange={(patch) => setAt(i, patch)}
                />
              ) : (
              <div className={`grid ${cols} items-center gap-2`}>
                <span
                  className={`grid h-8 w-8 place-items-center justify-self-center rounded-full text-[13px] font-semibold transition-colors ${done ? 'bg-accent text-on-accent' : 'text-faint border border-line'}`}
                  aria-label={done ? `Set ${i + 1} logged` : `Set ${i + 1}`}
                >
                  {done ? <Icon name="check" size={16} /> : i + 1}
                </span>
                {showKg && <NumField
                  decimal
                  max={999}
                  value={s.w}
                  onChange={(w) => setAt(i, { w })}
                  onFocus={() => setActiveRow(i)}
                  onBlur={() => setActiveRow((r) => (r === i ? null : r))}
                  label={`${name} set ${i + 1} weight in kg`}
                  placeholder={ph?.w != null && ph.w > 0 ? fmtKg(ph.w) : bw ? 'BW' : '–'}
                  suffix="kg"
                  className={`field !h-12 !pr-9 text-[18px] font-medium ${done ? '!bg-raised/50' : ''}`}
                />}
                <NumField
                  max={timed ? 900 : 100}
                  value={s.r}
                  onChange={(r) => setAt(i, { r })}
                  label={`${name} set ${i + 1} ${unit}`}
                  placeholder={ph?.r != null ? String(ph.r) : '–'}
                  className={`field !h-12 text-[18px] font-medium ${done ? '!bg-raised/50' : ''}`}
                />
              </div>
              )}
              {activeRow === i && showKg && (
                <div className="fade-enter mt-1.5 ml-[42px] flex flex-wrap gap-1.5" role="group" aria-label={`Quick weight for set ${i + 1}`}>
                  {picks.map((w) => {
                    const on = s.w === w;
                    return (
                      <button
                        key={w}
                        type="button"
                        // keep focus in the kg field so the picker stays open and typing still works
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => setAt(i, { w: bw && w === 0 ? null : w })}
                        aria-pressed={on}
                        className={`h-11 min-w-[56px] rounded-xl px-3 text-[15px] font-medium transition-colors ${on ? 'bg-accent text-on-accent' : 'bg-raised text-fg hover:bg-line/60'}`}
                      >
                        {bw && w === 0 ? 'BW' : fmtKg(w)}
                      </button>
                    );
                  })}
                  {i < rows.length - 1 && s.w !== null && (
                    <button
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => write(rows.map((x, j) => (j > i && !isLogged(x) ? { ...x, w: s.w } : x)))}
                      className="h-11 rounded-xl px-3 text-[13.5px] font-medium text-accent hover:bg-raised"
                    >
                      Same for next sets
                    </button>
                  )}
                </div>
              )}
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex items-center gap-0.5 -ml-2 whitespace-nowrap">
          <button type="button" className="btn-quiet !px-3" onClick={() => write([...rows, { w: null, r: null }])} aria-label={`Add a set to ${name}`}>
            <Icon name="plus" size={18} /> Set
          </button>
          <button type="button" className="btn-quiet !px-3 disabled:opacity-35" disabled={rows.length <= 1} onClick={() => write(rows.slice(0, -1))} aria-label={`Remove last set from ${name}`}>
            <Icon name="minus" size={18} /> Set
          </button>
          <button
            type="button"
            className="btn-quiet !px-3 disabled:opacity-35"
            disabled={!last}
            onClick={() => {
              if (!last) return;
              const copied = last.sets.map((x) => ({ ...x }));
              write(copied);
              if (loggedCount === 0) onSetLogged();
            }}
            aria-label={`Copy last session into ${name}`}
          >
            <Icon name="copy" size={18} /> Copy last
          </button>
          {bw && !timed && !showKg && (
            <button type="button" className="btn-quiet !px-2" onClick={() => setAddKg(true)} aria-label={`Add weight to ${name}, for a belt or vest`}>
              + kg
            </button>
          )}
          <span className="ml-auto text-[12.5px] text-faint pr-0.5">{loggedCount}/{rows.length}</span>
        </div>
      </div>
      {bodyOpen && <MuscleSheet exerciseId={p.exerciseId} onClose={() => setBodyOpen(false)} />}
      {sharing && pr && <PRShareFor exerciseId={p.exerciseId} name={name} date={date} pr={pr} onClose={() => setSharing(false)} />}
    </section>
  );
}

export const ExerciseBlock = memo(ExerciseBlockInner);

const TIMER_KEY = 'leanlog.timer.';

/** Seconds since a stored start time; the start survives reloads and a locked phone. */
function useStopwatch(storeKey: string) {
  const key = TIMER_KEY + storeKey;
  const [start, setStart] = useState<number | null>(() => {
    try { const v = Number(localStorage.getItem(key)); return v > 0 ? v : null; } catch { return null; }
  });
  const [, tick] = useState(0);
  useEffect(() => {
    if (start === null) return;
    const id = window.setInterval(() => tick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [start]);
  const run = () => {
    const now = Date.now();
    setStart(now);
    try { localStorage.setItem(key, String(now)); } catch { /* ignore */ }
  };
  const stop = (): number => {
    const sec = start === null ? 0 : (Date.now() - start) / 1000;
    setStart(null);
    try { localStorage.removeItem(key); } catch { /* ignore */ }
    return sec;
  };
  return { running: start !== null, seconds: start === null ? 0 : Math.max(0, Math.floor((Date.now() - start) / 1000)), run, stop };
}

const clock = (sec: number) => {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(s).padStart(2, '0')}`;
};

/** One run/ride: minutes, optional km, a start/stop timer and the pace. */
function CardioRow({ index, name, storeKey, set, hint, done, onChange }: {
  index: number;
  name: string;
  storeKey: string;
  set: SetEntry;
  hint: SetEntry | null;
  done: boolean;
  onChange: (patch: Partial<SetEntry>) => void;
}) {
  const sw = useStopwatch(storeKey);
  const finish = () => {
    const sec = sw.stop();
    if (sec < 5) return;
    // Timer time is added to anything already typed, so a paused run can be resumed.
    onChange({ r: Math.round(((set.r ?? 0) + sec / 60) * 10) / 10 });
  };
  const field = `field !h-12 text-[18px] font-medium ${done ? '!bg-raised/50' : ''}`;
  return (
    <>
      <div className="grid grid-cols-[34px_1fr_1fr_auto] items-center gap-2">
        <span
          className={`grid h-8 w-8 place-items-center justify-self-center rounded-full text-[13px] font-semibold transition-colors ${done ? 'bg-accent text-on-accent' : 'text-faint border border-line'}`}
          aria-label={done ? `Run ${index + 1} logged` : `Run ${index + 1}`}
        >
          {done ? <Icon name="check" size={16} /> : index + 1}
        </span>
        {sw.running ? (
          <div className="field !h-12 flex items-center font-display text-[24px] font-bold tabular-nums text-accent" role="timer" aria-live="off" aria-label={`${name} timer`}>
            {clock(sw.seconds)}
          </div>
        ) : (
          <NumField decimal max={600} value={set.r} onChange={(r) => onChange({ r })} label={`${name} run ${index + 1} minutes`} placeholder={hint?.r != null ? fmtKg(hint.r) : '–'} suffix="min" className={`${field} !pr-11`} />
        )}
        <NumField decimal max={300} value={set.d ?? null} onChange={(d) => onChange({ d })} label={`${name} run ${index + 1} distance in km`} placeholder={hint?.d ? fmtKg(hint.d) : '–'} suffix="km" className={`${field} !pr-10`} />
        <button
          type="button"
          onClick={() => (sw.running ? finish() : sw.run())}
          className={`grid h-12 w-12 place-items-center rounded-xl text-[13px] font-bold ${sw.running ? 'bg-hiit text-black' : 'bg-accent text-on-accent'}`}
          aria-label={sw.running ? `Stop ${name} timer and save the minutes` : `Start ${name} timer`}
        >
          {sw.running ? 'Stop' : <Icon name="timer" size={20} />}
        </button>
      </div>
      {(sw.running || (set.r && set.d)) && (
        <p className="ml-[42px] mt-1 text-[12.5px] text-muted">
          {sw.running
            ? 'Timer running. It keeps counting with the screen off. Tap Stop to save the minutes.'
            : `${fmtMinutes(set.r ?? 0)} · ${fmtKg(set.d ?? 0)} km · pace ${fmtPace(set.r ?? 0, set.d ?? 1)}`}
        </p>
      )}
    </>
  );
}

/** Reads the name and streak only while the card is open, so exercise blocks don't re-render on every store change. */
function PRShareFor({ exerciseId, name, date, pr, onClose }: { exerciseId: string; name: string; date: string; pr: PRInfo; onClose: () => void }) {
  const { settings, byDate } = useStore();
  const data = useMemo(() => {
    const w = weeklyStreak(byDate, date, settings.weeklyGoals, settings.pauses);
    return { exerciseId, name, date, pr, athlete: settings.name, weeks: w.current, muscle: getExercise(exerciseId)?.muscle ?? null };
    // The card is a snapshot of the moment it was opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <PRShare data={data} onClose={onClose} />;
}
