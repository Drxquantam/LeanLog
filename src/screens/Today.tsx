import { useCallback, useMemo, useState } from 'react';
import type { HiitLog, LogDay, Machine, SetEntry, TemplateId, WalkLog } from '../lib/types';
import { useStore } from '../lib/store';
import { ROTATION, TEMPLATES, cardioLabel, carriedFrom, exerciseName, isClosedDay, prescriptions, plannedSetCount, scheduledTemplate } from '../lib/program';
import { WorkoutEditing, type EditTarget, type PickTarget } from './WorkoutEditing';
import { dayVolume, didTrain, fmtInt, loggedSetCount } from '../lib/calc';
import { prInfo } from '../lib/pr';
import { SHIELDS_PER_MONTH, canShield, nextWorkout, sessionsFor, shieldsLeft } from '../lib/logs';
import { diffDays, dowLong, fmtShort, fromKey, monthShort } from '../lib/date';
import { href, navigate } from '../lib/router';
import { ExerciseBlock } from './ExerciseBlock';
import { VoiceBar, firstOpen } from '../components/VoiceBar';
import { groupByRegion, muscleOf, MUSCLE_NAME, type Muscle } from '../lib/muscles';
import { BodyFigure } from '../components/BodyMap';
import { WrappedBanner } from '../components/Wrapped';
import { WeekStrip } from '../components/WeeklyStreak';
import { pauseOn, reasonLabel } from '../lib/weekly';
import { Icon } from '../components/Icon';
import { NumField, ProgressBar, Segmented, Toggle } from '../components/ui';
import { RestTimer, type TimerState } from '../components/RestTimer';

export function DayEditor({ date, today }: { date: string; today: string }) {
  const { getLog, updateLog, logs, byDate, settings } = useStore();
  const stored = byDate.get(date) ?? getLog(date);
  // The rotation decides each day's workout.
  const tplId = scheduledTemplate(date);
  const log = stored.templateId === tplId ? stored : { ...stored, templateId: tplId };
  const isToday = date === today;
  const tpl = TEMPLATES[tplId];
  const { main, abs } = prescriptions(tplId);
  const planned = plannedSetCount(tplId);
  const trained = didTrain(log);
  const carried = tplId !== 'REST' ? carriedFrom(date) : null;
  const nextInRotation = ROTATION[(ROTATION.indexOf(tplId) + 1) % ROTATION.length] ?? 'CS-A';
  const [edit, setEdit] = useState<EditTarget | null>(null);
  const [pick, setPick] = useState<PickTarget | null>(null);
  const editMain = useCallback((exerciseId: string) => tplId !== 'REST' && setEdit({ block: tplId, exerciseId }), [tplId]);
  const editAbs = useCallback((exerciseId: string) => setEdit({ block: 'ABS', exerciseId }), []);
  const logged = loggedSetCount(log);
  // Exercises logged on this day that the (edited) plan no longer lists.
  const extras = useMemo(() => {
    const planned = new Set([...main, ...abs].map((p) => p.exerciseId));
    return Object.entries(log.ex)
      .filter(([id, sets]) => !planned.has(id) && sets.some((s) => s.w !== null || s.r !== null))
      .map(([id, sets]) => ({ exerciseId: id, sets: sets.length, target: '–' }));
  }, [main, abs, log.ex]);
  const totalRows = useMemo(
    () => [...main, ...abs, ...extras].reduce((n, p) => n + (log.ex[p.exerciseId]?.length ?? p.sets), 0),
    [main, abs, extras, log.ex],
  );
  const [timer, setTimer] = useState<TimerState | null>(null);
  const [voiceOn, setVoiceOn] = useState(false);
  const [focusPick, setFocusPick] = useState<string | null>(null);
  // Screen order: body-part groups, then abs. Voice fills them in this order.
  const voiceItems = useMemo(() => [...groupByRegion(main).flatMap((g) => g.items), ...abs, ...extras], [main, abs, extras]);
  const voiceFocus = voiceOn ? (focusPick && voiceItems.some((p) => p.exerciseId === focusPick) ? focusPick : firstOpen(voiceItems, log)) : null;

  const update = useCallback((fn: (l: LogDay) => LogDay) => updateLog(date, fn), [updateLog, date]);
  const onSets = useCallback((id: string, sets: SetEntry[]) => update((l) => ({ ...l, ex: { ...l.ex, [id]: sets } })), [update]);
  const removeExtra = useCallback(
    (id: string) => {
      const name = exerciseName(id);
      if (!window.confirm(`Remove ${name} and its sets from this day?`)) return;
      update((l) => {
        const ex = { ...l.ex };
        delete ex[id];
        return { ...l, ex };
      });
      setFocusPick((f) => (f === id ? null : f));
    },
    [update],
  );
  const onSetLogged = useCallback(() => {
    if (settings.restTimer) setTimer({ endsAt: Date.now() + settings.restSeconds * 1000, total: settings.restSeconds });
  }, [settings.restTimer, settings.restSeconds]);

  const d = fromKey(date);
  const rel = diffDays(today, date);
  const eyebrow = isToday ? `Today · ${dowLong(date)}` : rel === -1 ? `Yesterday · ${dowLong(date)}` : rel === 1 ? `Tomorrow · ${dowLong(date)}` : dowLong(date);

  return (
    <div className="pb-tabbar">
      <header className="safe-top px-4 sm:px-6">
        <div className="flex items-center justify-between pt-4 h-[52px]">
          {isToday ? (
            <span className="eyebrow">{eyebrow}</span>
          ) : (
            <a href={href({ name: 'calendar' })} className="btn-quiet -ml-3 !px-2" aria-label="Back to calendar">
              <Icon name="chevronLeft" /> <span className="text-[14px]">Calendar</span>
            </a>
          )}
          {!isToday && (
            <button type="button" className="btn-quiet !px-3 -mr-3 text-accent" onClick={() => navigate({ name: 'today' })}>
              Go to today
            </button>
          )}
        </div>
        {!isToday && <div className="eyebrow">{eyebrow}{date < today ? ' · editing past day' : ''}</div>}
        <h1 className="display mt-0.5 text-[52px] font-bold leading-[0.9] tracking-tight uppercase">
          {d.getDate()} {monthShort(date)}
        </h1>

        <div className="mt-4 flex items-center gap-3">
          <span className={`display grid h-11 min-w-[52px] place-items-center rounded-xl px-2 text-[20px] font-bold ${tplId === 'REST' ? 'text-faint ring-1 ring-inset ring-line' : 'bg-accent/10 text-accent'}`}>{tpl.code}</span>
          <div className="min-w-0">
            <div className="text-[17px] font-semibold leading-tight">{tplId === 'REST' ? (isClosedDay(date) ? 'Gym closed · rest day' : 'Rest day') : tpl.name}</div>
            {tplId !== 'REST' && <div className="text-[12.5px] text-muted">{log.pick ? `${tpl.short} · your pick, the rotation carries on from here` : `${tpl.short} in your rotation`}</div>}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {tpl.cardio === 'hiit' && <span className="chip !border-hiit/50 !text-hiit"><Icon name="bolt" size={14} /> HIIT 15 min</span>}
          {(tpl.cardio === 'incline' || tpl.cardio === 'easy-walk') && <span className="chip"><Icon name="walk" size={14} /> {cardioLabel(log.templateId)}</span>}
          {tpl.abs && <span className="chip">+ Abs</span>}
        </div>
        {tplId !== 'REST' && (
          <WorkoutMuscles ids={main.map((p) => p.exerciseId)} />
        )}
        {isToday && <WeekStrip today={today} />}
        {isToday && <WrappedBanner today={today} />}

        {tplId !== 'REST' && !trained && date <= today && (
          <DayChoices date={date} today={today} log={log} tplId={tplId} carried={carried} nextInRotation={nextInRotation} update={update} />
        )}

        {tplId !== 'REST' && !(log.skipped && !trained) && (
          <div className="mt-5">
            <div className="mb-2 flex items-baseline justify-between">
              <span className="text-[13px] text-muted">
                <span className="display text-[20px] font-semibold text-fg">{logged}</span> of {totalRows} sets
              </span>
              {log.done && <span className="text-[12.5px] font-medium text-accent">Finished</span>}
            </div>
            <ProgressBar value={logged} max={totalRows || planned} label="Sets logged" />
          </div>
        )}
      </header>

      {tplId === 'REST' ? (
        <RestBlock date={date} />
      ) : log.skipped && !trained ? null : (
        <div className="mt-3">
          {groupByRegion(main).map((g) => (
            <div key={g.region}>
              <div className="flex items-baseline gap-2 px-4 sm:px-6 pt-5 pb-1 hairline first:border-t-0">
                <h2 className="display text-[22px] font-semibold uppercase tracking-wide">{g.region}</h2>
                <span className="text-[12px] text-faint">{g.items.length} exercise{g.items.length === 1 ? '' : 's'}</span>
              </div>
              {g.items.map((p) => (
                <ExerciseBlock key={p.exerciseId} date={date} p={p} sets={log.ex[p.exerciseId]} logs={logs} baseline={settings.baselines[p.exerciseId]} onChange={onSets} onSetLogged={onSetLogged} onEdit={editMain} focused={voiceFocus === p.exerciseId} />
              ))}
            </div>
          ))}
          <div className="px-4 sm:px-6 pb-2">
            <button type="button" className="btn-outline w-full border-dashed" onClick={() => setPick({ block: tplId })}>
              <Icon name="plus" size={18} /> Add exercise
            </button>
          </div>
          {abs.length > 0 && (
            <>
              <div className="px-4 sm:px-6 pt-6 pb-1 hairline">
                <h2 className="display text-[24px] font-semibold uppercase tracking-wide">Abs</h2>
              </div>
              {abs.map((p) => (
                <ExerciseBlock key={p.exerciseId} date={date} p={p} sets={log.ex[p.exerciseId]} logs={logs} baseline={settings.baselines[p.exerciseId]} onChange={onSets} onSetLogged={onSetLogged} onEdit={editAbs} focused={voiceFocus === p.exerciseId} />
              ))}
              <div className="px-4 sm:px-6 pb-2">
                <button type="button" className="btn-quiet w-full" onClick={() => setPick({ block: 'ABS' })}>
                  <Icon name="plus" size={18} /> Add abs exercise
                </button>
              </div>
            </>
          )}
          {extras.length > 0 && (
            <>
              <div className="px-4 sm:px-6 pt-6 pb-1 hairline">
                <h2 className="display text-[24px] font-semibold uppercase tracking-wide">Also logged</h2>
                <p className="text-[12.5px] text-muted">Not in this workout’s plan. Tap × to remove one you added by mistake.</p>
              </div>
              {extras.map((p) => (
                <ExerciseBlock key={p.exerciseId} date={date} p={p} sets={log.ex[p.exerciseId]} logs={logs} baseline={settings.baselines[p.exerciseId]} onChange={onSets} onSetLogged={onSetLogged} onRemove={removeExtra} focused={voiceFocus === p.exerciseId} />
              ))}
            </>
          )}
          <FinishBar log={log} logs={logs} onToggle={(done) => update((l) => ({ ...l, done }))} />
        </div>
      )}

      <div className="mt-8 space-y-6 px-4 sm:px-6">
        <CardioCard log={log} update={update} />
        <DailyNumbers log={log} update={update} />
        {isToday && <UpNext date={date} byDate={byDate} />}
      </div>

      {tplId !== 'REST' && !(log.skipped && !trained) && (
        <>
          <div className="h-28" aria-hidden />
          <VoiceBar
            date={date}
            items={voiceItems}
            log={log}
            logs={logs}
            settings={settings}
            update={update}
            onSetLogged={onSetLogged}
            focus={voiceFocus}
            onFocus={setFocusPick}
            active={voiceOn}
            onActive={setVoiceOn}
          />
        </>
      )}
      <RestTimer timer={timer} onChange={setTimer} />
      <WorkoutEditing date={date} templateId={tplId} edit={edit} pick={pick} onEdit={setEdit} onPick={setPick} />
    </div>
  );
}

function RestBlock({ date }: { date: string }) {
  const tue = isClosedDay(date);
  return (
    <div className="mx-4 sm:mx-6 mt-6 rounded-2xl border border-line px-5 py-6">
      <Icon name="moon" size={22} className="text-muted" />
      <p className="mt-3 display text-[26px] font-semibold leading-tight">{tue ? 'Gym closed. Rest day.' : 'Rest day'}</p>
      <p className="mt-1 text-[14px] text-muted">Easy walk, hit your steps, keep protein high. Recovery is where the muscle stays.</p>
    </div>
  );
}

function FinishBar({ log, logs, onToggle }: { log: LogDay; logs: LogDay[]; onToggle: (done: boolean) => void }) {
  const sets = loggedSetCount(log);
  const vol = dayVolume(log);
  const prs = Object.entries(log.ex).filter(([id, s]) => prInfo(id, s, sessionsFor(logs, id, log.date))).length;
  return (
    <div className="px-4 sm:px-6 pt-5 hairline">
      {log.done ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-accent/10 px-4 py-3.5">
          <div>
            <div className="flex items-center gap-2 font-semibold text-accent"><Icon name="check" size={18} /> Workout finished</div>
            <div className="mt-0.5 text-[13px] text-muted">
              {sets} sets · {fmtInt(vol)} kg volume{prs > 0 ? ` · ${prs} PR${prs > 1 ? 's' : ''}` : ''}
            </div>
          </div>
          <button type="button" className="btn-quiet !px-3" onClick={() => onToggle(false)}>Reopen</button>
        </div>
      ) : (
        <button type="button" className="btn-primary w-full !min-h-[52px] text-[16px] font-semibold disabled:opacity-40" disabled={sets === 0} onClick={() => onToggle(true)}>
          <Icon name="check" size={18} /> Finish workout
        </button>
      )}
      {!log.done && sets === 0 && <p className="mt-2 text-center text-[12.5px] text-faint">Log at least one set to finish.</p>}
    </div>
  );
}

const MACHINES: { value: Machine; label: string }[] = [
  { value: 'bike', label: 'Bike' },
  { value: 'rower', label: 'Rower' },
  { value: 'treadmill', label: 'Treadmill' },
];

function CardioCard({ log, update }: { log: LogDay; update: (fn: (l: LogDay) => LogDay) => void }) {
  const plan = TEMPLATES[log.templateId].cardio;
  const [openHiit, setOpenHiit] = useState(false);
  const [openWalk, setOpenWalk] = useState(false);
  const hiitOpen = plan === 'hiit' || openHiit || log.hiit.done;
  const walkOpen = plan === 'incline' || plan === 'easy-walk' || openWalk || log.walk.done;
  const setH = (patch: Partial<HiitLog>) => update((l) => ({ ...l, hiit: { ...l.hiit, ...patch } }));
  const setW = (patch: Partial<WalkLog>) => update((l) => ({ ...l, walk: { ...l.walk, ...patch } }));

  return (
    <section aria-labelledby="cardio-h" className="card overflow-hidden">
      <h2 id="cardio-h" className="sr-only">Cardio</h2>
      <div className="px-4 pt-3.5 pb-3">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-hiit/15 text-hiit"><Icon name="bolt" size={18} /></span>
          <div className="flex-1 min-w-0">
            <div className="font-semibold">HIIT {plan === 'hiit' && <span className="ml-1 text-[12px] font-medium text-hiit">Planned</span>}</div>
            <div className="text-[12.5px] text-muted">15 min · 8-10 × 30 s hard / 60-90 s easy</div>
          </div>
          <Toggle tone="hiit" checked={log.hiit.done} onChange={(done) => setH(done ? { done, min: log.hiit.min ?? 15 } : { done })} label="HIIT done" />
        </div>
        {hiitOpen ? (
          <div className="mt-3 grid grid-cols-3 gap-2">
            <LabeledNum label="Minutes" value={log.hiit.min} onChange={(min) => setH({ min })} placeholder="15" max={120} />
            <LabeledNum label="Rounds" value={log.hiit.rounds} onChange={(rounds) => setH({ rounds })} placeholder="8-10" max={40} />
            <LabeledNum label="Effort 1-10" value={log.hiit.rpe} onChange={(rpe) => setH({ rpe: rpe === null ? null : Math.max(1, rpe) })} placeholder="8" max={10} />
            <div className="col-span-3">
              <Segmented label="HIIT machine" value={log.hiit.machine ?? ('' as Machine)} options={MACHINES} onChange={(machine) => setH({ machine: log.hiit.machine === machine ? null : machine })} />
            </div>
          </div>
        ) : (
          <button type="button" className="mt-1 -ml-2 btn-quiet !min-h-[40px] !px-2 text-[13px]" onClick={() => setOpenHiit(true)}>Log HIIT anyway</button>
        )}
      </div>
      <div className="hairline px-4 pt-3.5 pb-3">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-raised text-muted"><Icon name="walk" size={18} /></span>
          <div className="flex-1 min-w-0">
            <div className="font-semibold">
              {plan === 'easy-walk' ? 'Easy walk' : 'Incline walk'}
              {(plan === 'incline' || plan === 'easy-walk') && <span className="ml-1 text-[12px] font-medium text-accent">Planned</span>}
            </div>
            <div className="text-[12.5px] text-muted">Minutes and incline</div>
          </div>
          <Toggle checked={log.walk.done} onChange={(done) => setW({ done })} label="Walk done" />
        </div>
        {walkOpen ? (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <LabeledNum label="Minutes" value={log.walk.min} onChange={(min) => setW({ min })} placeholder={plan === 'easy-walk' ? '30' : '20'} max={300} />
            <LabeledNum label="Incline %" value={log.walk.incline} onChange={(incline) => setW({ incline })} placeholder={plan === 'easy-walk' ? '0' : '10'} max={30} decimal />
          </div>
        ) : (
          <button type="button" className="mt-1 -ml-2 btn-quiet !min-h-[40px] !px-2 text-[13px]" onClick={() => setOpenWalk(true)}>Log a walk</button>
        )}
      </div>
    </section>
  );
}

function LabeledNum({ label, value, onChange, placeholder, max, decimal = false }: { label: string; value: number | null; onChange: (n: number | null) => void; placeholder?: string; max?: number; decimal?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11.5px] font-medium text-muted">{label}</span>
      <NumField value={value} onChange={onChange} label={label} placeholder={placeholder} max={max} decimal={decimal} />
    </label>
  );
}

function DailyNumbers({ log, update }: { log: LogDay; update: (fn: (l: LogDay) => LogDay) => void }) {
  const { settings } = useStore();
  const rows = [
    { key: 'steps' as const, label: 'Steps', icon: 'steps' as const, tone: 'steps' as const, target: settings.steps, unit: '' },
    { key: 'cal' as const, label: 'Calories', icon: 'flame' as const, tone: 'cal' as const, target: settings.cal, unit: 'kcal' },
    { key: 'protein' as const, label: 'Protein', icon: 'check' as const, tone: 'accent' as const, target: settings.protein, unit: 'g' },
  ];
  const toneText = { steps: 'text-steps', cal: 'text-cal', accent: 'text-accent' };
  return (
    <section aria-labelledby="daily-h">
      <h2 id="daily-h" className="display text-[24px] font-semibold uppercase tracking-wide mb-2">Daily numbers</h2>
      <div className="card divide-y divide-line/70">
        {rows.map((r) => {
          const v = log[r.key];
          const pct = v !== null ? Math.round((v / r.target) * 100) : 0;
          return (
            <div key={r.key} className="px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="text-[14.5px] font-medium">{r.label}</div>
                  <div className="text-[12.5px] text-muted">
                    {v === null ? `Target ${fmtInt(r.target)}${r.unit ? ` ${r.unit}` : ''}` : (
                      <>
                        <span className={pct >= 100 && r.key !== 'cal' ? toneText[r.tone] : ''}>{pct}%</span> of {fmtInt(r.target)}
                        {r.key === 'cal' && v > r.target ? ` · ${fmtInt(v - r.target)} over` : ''}
                      </>
                    )}
                  </div>
                </div>
                <div className="w-[128px]">
                  <NumField value={v} onChange={(n) => update((l) => ({ ...l, [r.key]: n }))} label={`${r.label}${r.unit ? ` in ${r.unit}` : ''}`} placeholder="–" suffix={r.unit} className="field text-right !pr-12 font-medium" max={r.key === 'steps' ? 200000 : 20000} />
                </div>
              </div>
              <div className="mt-2.5">
                <ProgressBar value={v ?? 0} max={r.target} tone={r.tone} label={`${r.label} progress`} height={4} />
              </div>
            </div>
          );
        })}
        <div className="px-4 py-3 flex items-center gap-3">
          <div className="flex-1">
            <div className="text-[14.5px] font-medium">Body weight</div>
            <div className="text-[12.5px] text-muted">Morning, after the bathroom</div>
          </div>
          <div className="w-[128px]">
            <NumField decimal value={log.weight} onChange={(weight) => update((l) => ({ ...l, weight }))} label="Body weight in kg" placeholder="–" suffix="kg" className="field text-right !pr-10 font-medium" max={300} />
          </div>
        </div>
        <label className="block px-4 py-3">
          <span className="text-[14.5px] font-medium">Notes</span>
          <textarea
            value={log.notes}
            onChange={(e) => update((l) => ({ ...l, notes: e.target.value }))}
            rows={2}
            placeholder="Energy, sleep, form cues…"
            className="mt-2 w-full resize-y rounded-xl bg-raised border border-transparent px-3 py-2.5 text-[15px] focus:border-accent focus:outline-none"
          />
        </label>
      </div>
    </section>
  );
}

function UpNext({ date, byDate }: { date: string; byDate: Map<string, LogDay> }) {
  const next = nextWorkout(date, byDate);
  const todayTpl = byDate.get(date)?.templateId ?? scheduledTemplate(date);
  const closed = isClosedDay(date) && todayTpl === 'REST';
  if (!next) return null;
  const t = TEMPLATES[next.templateId];
  const days = diffDays(date, next.date);
  return (
    <section aria-labelledby="next-h" className="rounded-2xl border border-line px-4 py-4">
      <h2 id="next-h" className="eyebrow">Up next</h2>
      {closed && <p className="mt-2 text-[15px] font-semibold">Gym closed, rest day</p>}
      <a href={href({ name: 'day', date: next.date })} className="mt-2 flex items-center gap-3 rounded-xl -mx-1 px-1 py-1 hover:bg-raised/40">
        <span className="display grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-raised text-[20px] font-bold">{t.code}</span>
        <span className="flex-1 min-w-0">
          <span className="block font-semibold truncate">{t.name}</span>
          <span className="block text-[13px] text-muted">
            {days === 1 ? 'Tomorrow' : fmtShort(next.date)} · {plannedSetCount(next.templateId)} sets{cardioLabel(next.templateId) ? ` · ${cardioLabel(next.templateId)}` : ''}
          </span>
        </span>
        <Icon name="chevronRight" className="text-faint" />
      </a>
    </section>
  );
}

const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Gym days in a row the current workout has been waiting (missed), counting back from `date`. */
function missedRun(date: string): number {
  let n = 0;
  for (let d: string | null = carriedFrom(date); d; d = carriedFrom(d)) n++;
  return n;
}

/**
 * Choices for an untrained gym day (today or earlier): skip it, switch to a different workout,
 * restart from Chest after a break, or use a Streak Shield.
 */
function DayChoices({ date, today, log, tplId, carried, nextInRotation, update }: {
  date: string;
  today: string;
  log: LogDay;
  tplId: TemplateId;
  carried: string | null;
  nextInRotation: TemplateId;
  update: (fn: (l: LogDay) => LogDay) => void;
}) {
  const { logs, settings } = useStore();
  const [switching, setSwitching] = useState(false);
  const away = pauseOn(date, settings.pauses);
  const left = shieldsLeft(logs, today);
  const month = MONTHS_LONG[Number(today.slice(5, 7)) - 1] ?? '';
  const shieldable = canShield(date, today, log);
  const run = carried ? missedRun(date) : 0;
  const tpl = TEMPLATES[tplId];
  // Switching only changes which plan is shown; nothing is logged yet, so blank rows are dropped.
  const choose = (id: TemplateId) => {
    update((l) => ({ ...l, pick: id, skipped: false, ex: {} }));
    setSwitching(false);
  };

  if (log.shield) {
    return (
      <div className="mt-4 flex items-center gap-3 rounded-2xl border border-steps/50 px-4 py-3">
        <Icon name="shield" className="text-steps shrink-0" />
        <div className="flex-1 text-[13.5px]">
          <div className="font-semibold">Streak Shield used</div>
          <div className="text-muted">Your streak is safe. {tpl.short} still waits for your next gym day.</div>
        </div>
        <button type="button" className="btn-outline !min-h-[40px] !px-3 text-[13.5px]" onClick={() => update((l) => ({ ...l, shield: false }))}>Undo</button>
      </div>
    );
  }

  if (away && !log.skipped) {
    return (
      <div className="mt-4 flex items-center gap-3 rounded-2xl border border-dashed border-line px-4 py-3">
        <Icon name="pause" className="text-muted shrink-0" />
        <div className="flex-1 text-[13.5px]">
          <div className="font-semibold">{reasonLabel(away.reason)} break</div>
          <div className="text-muted">This day doesn’t count against your streaks. Train anyway and it still counts. {tpl.short} waits for you.</div>
        </div>
      </div>
    );
  }

  if (log.skipped) {
    return (
      <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line px-4 py-3">
        <div className="flex-1 text-[13.5px]">
          <div className="font-semibold">Skipped</div>
          <div className="text-muted">The rotation moved on to {TEMPLATES[nextInRotation].name}.</div>
        </div>
        <button type="button" className="btn-outline !min-h-[40px] !px-3 text-[13.5px]" onClick={() => update((l) => ({ ...l, skipped: false }))}>Undo</button>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-2xl border border-line px-4 py-3">
      {carried && (
        <p className="mb-2 text-[13.5px]">
          <span className="font-semibold">
            {run > 1 ? `${tpl.short} has waited ${run} gym days.` : `You missed ${tpl.short} on ${fmtShort(carried)}.`}
          </span>{' '}
          <span className="text-muted">It’s waiting so that body part still gets trained.</span>
        </p>
      )}
      {run > 1 && tplId !== 'CS-A' && (
        <button type="button" className="btn-primary mb-3 w-full !min-h-[40px] text-[13.5px]" onClick={() => choose('CS-A')}>
          Back after a break? Restart from Chest A
        </button>
      )}
      <p className="text-[12.5px] text-muted">
        Doing something else? <strong className="font-medium text-fg">Switch</strong> and the rotation carries on from it. Not doing {tpl.short}?{' '}
        <strong className="font-medium text-fg">Skip</strong> moves on to {TEMPLATES[nextInRotation].short}. Not training at all? Do nothing and it waits for you.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" aria-expanded={switching} className="btn-outline !min-h-[40px] !px-3 text-[13.5px]" onClick={() => setSwitching((v) => !v)}>
          <Icon name="swap" size={16} /> Switch
        </button>
        <button type="button" className="btn-outline !min-h-[40px] !px-3 text-[13.5px]" onClick={() => update((l) => ({ ...l, skipped: true }))}>Skip</button>
        {shieldable && (
          <button
            type="button"
            disabled={left === 0}
            className="btn-outline !min-h-[40px] !px-3 text-[13.5px] disabled:opacity-50"
            onClick={() => update((l) => ({ ...l, shield: true }))}
          >
            <Icon name="shield" size={16} className="text-steps" /> Shield · {left} left
          </button>
        )}
      </div>
      {shieldable && (
        <p className="mt-2 text-[12px] text-faint">
          {left === 0 ? `No Streak Shields left in ${month}. You get ${SHIELDS_PER_MONTH} new ones on the 1st.` : `A shield keeps your streak alive on a day you can’t train. ${SHIELDS_PER_MONTH} a month, they don’t carry over.`}
        </p>
      )}
      {switching && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {ROTATION.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === tplId}
              onClick={() => (id === tplId ? setSwitching(false) : choose(id))}
              className={`rounded-xl px-3 py-2.5 text-left text-[13px] transition-colors ${id === tplId ? 'bg-accent text-on-accent' : 'bg-raised hover:bg-raised/70'}`}
            >
              <span className="block font-semibold">{TEMPLATES[id].short}</span>
              <span className={`block text-[12px] ${id === tplId ? '' : 'text-muted'}`}>{TEMPLATES[id].name}</span>
            </button>
          ))}
          {log.pick && (
            <button type="button" className="btn-quiet col-span-2 !min-h-[40px] text-[13px]" onClick={() => { update((l) => ({ ...l, pick: null, ex: {} })); setSwitching(false); }}>
              Back to the rotation’s workout
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Today's workout at a glance: every muscle it trains, lit on a front and back figure. */
function WorkoutMuscles({ ids }: { ids: string[] }) {
  const main = new Set<Muscle>();
  const help = new Set<Muscle>();
  for (const id of ids) {
    const m = muscleOf(id);
    m.primary.forEach((x) => main.add(x));
    m.secondary.forEach((x) => help.add(x));
  }
  main.forEach((x) => help.delete(x));
  if (!main.size) return null;
  const p = [...main], s = [...help];
  return (
    <div className="mt-3 flex items-center gap-3">
      <div className="flex shrink-0 gap-1">
        <BodyFigure view="front" primary={p} secondary={s} className="h-20 w-auto" label="Front: muscles trained today" />
        <BodyFigure view="back" primary={p} secondary={s} className="h-20 w-auto" label="Back: muscles trained today" />
      </div>
      <p className="text-[12.5px] leading-relaxed text-muted">
        <span className="font-medium text-fg">Hits:</span> {p.map((x) => MUSCLE_NAME[x]).join(' · ')}
      </p>
    </div>
  );
}
