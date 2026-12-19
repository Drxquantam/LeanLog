import { useMemo, useState } from 'react';
import { useStore } from '../lib/store';
import { gymOffDays } from '../lib/program';
import { addDays, DOW_LETTERS, fmtShort, startOfWeek } from '../lib/date';
import { isWorkoutDay } from '../lib/logs';
import { MAX_FREEZES, PAUSE_REASONS, WEEKS_PER_FREEZE, pauseOn, reasonLabel, setGoal, weekLine, weeklyStreak, type WeekResult, type WeeklyStreak } from '../lib/weekly';
import { Icon } from './Icon';
import { Sheet } from './ui';
import { href } from '../lib/router';

export function useWeekly(today: string): WeeklyStreak {
  const { byDate, settings } = useStore();
  return useMemo(() => weeklyStreak(byDate, today, settings.weeklyGoals, settings.pauses), [byDate, today, settings.weeklyGoals, settings.pauses]);
}

/** One tappable line on Today: streak, this week's progress and freezes. Opens Profile. */
export function WeekStrip({ today }: { today: string }) {
  const s = useWeekly(today);
  const t = s.thisWeek;
  return (
    <a href={href({ name: 'profile' })} className="mt-4 flex items-center gap-3 rounded-2xl bg-raised/60 px-3.5 py-2.5 hover:bg-raised" aria-label={`Weekly streak ${s.current} weeks. ${t.count} of ${t.need} workouts this week. ${s.freezes} freezes. Open profile`}>
      <Icon name="flame" size={20} className={s.current > 0 ? 'text-accent' : 'text-faint'} />
      <span className="min-w-0 flex-1 text-[13.5px] leading-tight">
        <span className="font-semibold">{s.current > 0 ? `${s.current}-week streak` : 'Weekly streak'}</span>
        <span className="text-muted"> · {t.need === 0 ? 'week off' : `${t.count}/${t.need} this week`}</span>
        <span className="block truncate text-[12px] text-muted">{weekLine(s)}</span>
      </span>
      <WeekDotsMini today={today} />
      {s.freezes > 0 && <span className="flex items-center text-steps" title="Week Freezes"><Icon name="snow" size={16} /><span className="text-[12px] font-bold">{s.freezes}</span></span>}
    </a>
  );
}

function WeekDotsMini({ today }: { today: string }) {
  const { byDate } = useStore();
  const mon = startOfWeek(today);
  return (
    <span className="hidden gap-1 min-[380px]:flex" aria-hidden>
      {Array.from({ length: 7 }, (_, i) => {
        const d = addDays(mon, i);
        const l = byDate.get(d);
        const done = !!l && isWorkoutDay(l);
        return <span key={i} className={`h-2 w-2 rounded-full ${done ? 'bg-accent' : d === today ? 'ring-1 ring-accent' : 'bg-line'}`} />;
      })}
    </span>
  );
}

/** This week's 7 days: trained, on a break, or still open. */
function WeekDots({ today }: { today: string }) {
  const { byDate, settings } = useStore();
  const mon = startOfWeek(today);
  return (
    <div className="flex gap-1.5" aria-hidden>
      {DOW_LETTERS.map((letter, i) => {
        const d = addDays(mon, i);
        const l = byDate.get(d);
        const done = !!l && isWorkoutDay(l);
        const away = !done && !!pauseOn(d, settings.pauses);
        return (
          <span key={i} className="flex flex-col items-center gap-1">
            <span
              className={`grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold ${
                done ? 'bg-accent text-on-accent' : away ? 'border border-dashed border-line text-faint' : d === today ? 'ring-2 ring-accent/60 text-fg' : d < today ? 'bg-raised text-faint' : 'border border-line text-muted'
              }`}
            >
              {done ? <Icon name="check" size={14} /> : away ? <Icon name="pause" size={12} /> : letter}
            </span>
          </span>
        );
      })}
    </div>
  );
}

const TILE: Record<WeekResult['status'], string> = {
  hit: 'bg-accent text-on-accent',
  frozen: 'bg-steps/20 text-steps ring-1 ring-inset ring-steps/50',
  paused: 'border border-dashed border-line text-faint',
  missed: 'bg-raised text-faint',
  pending: 'ring-1 ring-inset ring-accent/60 text-fg',
};
const TILE_LABEL: Record<WeekResult['status'], string> = { hit: 'goal hit', frozen: 'saved by a freeze', paused: 'on a break', missed: 'missed', pending: 'this week' };

/** Weekly streak: progress this week, the last weeks, freezes, goal and breaks. */
export function WeeklyStreakCard({ today, compact = false }: { today: string; compact?: boolean }) {
  const s = useWeekly(today);
  const [sheet, setSheet] = useState(false);
  const t = s.thisWeek;
  const recent = s.weeks.slice(-8);
  const pct = t.need > 0 ? Math.min(1, t.count / t.need) : 1;

  return (
    <section aria-labelledby="weekly-h" className={`rounded-3xl border border-line ${compact ? 'p-4' : 'p-5'}`}>
      <div className="flex items-start gap-4">
        <div className="relative grid h-[76px] w-[76px] shrink-0 place-items-center">
          <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="20" cy="20" r="17" fill="none" stroke="rgb(var(--line))" strokeWidth="3.4" />
            <circle cx="20" cy="20" r="17" fill="none" stroke="rgb(var(--accent))" strokeWidth="3.4" strokeLinecap="round" strokeDasharray={`${pct * 106.8} 106.8`} />
          </svg>
          <span className="text-center leading-none">
            <span className="display block text-[30px] font-bold">{s.current}</span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted">{s.current === 1 ? 'week' : 'weeks'}</span>
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <h2 id="weekly-h" className="eyebrow">Weekly streak</h2>
          <p className="mt-0.5 text-[15px] font-semibold">
            {t.need === 0 ? 'Week off' : `${t.count} of ${t.need} workouts this week`}
            {t.need > 0 && t.need < t.goal && <span className="ml-1 text-[12px] font-medium text-muted">(goal {t.goal}, {t.scaled === 'break' ? 'lowered for your break' : 'counted from your first workout'})</span>}
          </p>
          <p className="mt-0.5 text-[13px] text-muted leading-snug">{weekLine(s)}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <WeekDots today={today} />
        <span className="flex items-center gap-0.5" aria-label={`${s.freezes} of ${MAX_FREEZES} Week Freezes`} title="Week Freezes">
          {Array.from({ length: MAX_FREEZES }, (_, i) => (
            <Icon key={i} name="snow" size={18} className={i < s.freezes ? 'text-steps' : 'text-line'} />
          ))}
        </span>
      </div>

      {!compact && (
        <>
          <div className="mt-5">
            <div className="mb-1.5 flex items-baseline justify-between text-[12px] text-muted">
              <span>Last {recent.length} {recent.length === 1 ? 'week' : 'weeks'}</span>
              <span>Best: <span className="font-semibold text-fg">{s.best}</span></span>
            </div>
            <ol className="flex gap-1.5">
              {recent.map((w) => (
                <li key={w.week} className={`flex h-10 flex-1 flex-col items-center justify-center rounded-lg text-[12px] font-bold leading-none ${TILE[w.status]}`} aria-label={`Week of ${fmtShort(w.week)}: ${w.count} workouts, ${TILE_LABEL[w.status]}`}>
                  {w.status === 'frozen' ? <Icon name="snow" size={15} /> : w.status === 'paused' ? <Icon name="pause" size={13} /> : w.count}
                </li>
              ))}
            </ol>
          </div>
          <p className="mt-3 text-[12px] text-faint leading-snug">
            {s.towardFreeze === null
              ? `Freezes full (${MAX_FREEZES}). A missed week uses one automatically.`
              : `${WEEKS_PER_FREEZE - s.towardFreeze} more ${WEEKS_PER_FREEZE - s.towardFreeze === 1 ? 'week' : 'weeks'} hit to earn a Week Freeze. A missed week uses one automatically.`}
          </p>
        </>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn-outline !min-h-[40px] !px-3 text-[13.5px]" onClick={() => setSheet(true)}>
          Goal: {s.goal}/week
        </button>
        <BreakButton today={today} />
      </div>

      <GoalSheet open={sheet} onClose={() => setSheet(false)} today={today} goal={s.goal} />
    </section>
  );
}

function GoalSheet({ open, onClose, today, goal }: { open: boolean; onClose: () => void; today: string; goal: number }) {
  const { settings, updateSettings } = useStore();
  const max = Math.max(1, 7 - gymOffDays().length);
  const choices = Array.from({ length: max }, (_, i) => i + 1);
  return (
    <Sheet open={open} onClose={onClose} title="Weekly goal">
      <p className="text-[14px] text-muted">How many workouts a week can you keep up on a busy week? Pick that, not your best week. Changing it starts from this week; past weeks keep their goal.</p>
      <div className="mt-4 grid grid-cols-6 gap-2" role="radiogroup" aria-label="Workouts per week">
        {choices.map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === goal}
            onClick={() => { updateSettings({ weeklyGoals: setGoal(settings.weeklyGoals, today, n) }); onClose(); }}
            className={`display h-14 rounded-2xl text-[24px] font-bold ${n === goal ? 'bg-accent text-on-accent' : 'bg-raised hover:bg-raised/70'}`}
          >
            {n}
          </button>
        ))}
      </div>
      <p className="mt-3 text-[12.5px] text-faint">3–4 a week is the sweet spot for building the habit. You can always do more.</p>
    </Sheet>
  );
}

/** "Take a break" / "I'm back". */
export function BreakButton({ today }: { today: string }) {
  const { settings, updateSettings } = useStore();
  const [open, setOpen] = useState(false);
  const pauses = settings.pauses ?? [];
  const current = pauseOn(today, pauses);
  const upcoming = pauses.find((p) => p.from > today);

  const back = () => {
    if (!current) return;
    // Coming back today: the break ends yesterday, so a workout today counts as normal.
    const next = current.from >= today ? pauses.filter((p) => p !== current) : pauses.map((p) => (p === current ? { ...p, to: addDays(today, -1) } : p));
    updateSettings({ pauses: next });
  };

  if (current) {
    return (
      <div className="flex w-full items-center gap-3 rounded-2xl bg-raised/70 px-3 py-2">
        <Icon name="pause" size={18} className="text-muted" />
        <span className="flex-1 text-[13px]">
          <span className="font-semibold">{reasonLabel(current.reason)} break</span>
          <span className="text-muted"> · since {fmtShort(current.from)}{current.to ? `, until ${fmtShort(current.to)}` : ''}</span>
        </span>
        <button type="button" className="btn-primary !min-h-[36px] !px-3 text-[13px]" onClick={back}>I’m back</button>
      </div>
    );
  }
  return (
    <>
      <button type="button" className="btn-outline !min-h-[40px] !px-3 text-[13.5px]" onClick={() => setOpen(true)}>
        <Icon name="pause" size={15} /> {upcoming ? `Break from ${fmtShort(upcoming.from)}` : 'Take a break'}
      </button>
      <BreakSheet open={open} onClose={() => setOpen(false)} today={today} />
    </>
  );
}

function BreakSheet({ open, onClose, today }: { open: boolean; onClose: () => void; today: string }) {
  const { settings, updateSettings } = useStore();
  const [reason, setReason] = useState<string>('travel');
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState('');
  const upcoming = (settings.pauses ?? []).filter((p) => p.from > today);
  const bad = to !== '' && to < from;

  const save = () => {
    if (bad) return;
    // Replace any break that overlaps the new one.
    const end = to || null;
    const rest = (settings.pauses ?? []).filter((p) => (p.to !== null && p.to < from) || (end !== null && p.from > end));
    updateSettings({ pauses: [...rest, { from, to: end, reason }].sort((a, b) => a.from.localeCompare(b.from)) });
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Take a break">
      <p className="text-[14px] text-muted">Travel, fever, a family shaadi. Life happens. Days on a break don’t count against your streaks, and the weekly goal shrinks to match.</p>
      <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Reason">
        {PAUSE_REASONS.map((r) => (
          <button key={r.id} type="button" role="radio" aria-checked={reason === r.id} onClick={() => setReason(r.id)}
            className={`h-10 rounded-full px-4 text-[14px] font-semibold ${reason === r.id ? 'bg-accent text-on-accent' : 'bg-raised'}`}>
            {r.label}
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-1 block text-[13px] text-muted">From</span>
          <input type="date" className="field" value={from} min={addDays(today, -6)} onChange={(e) => e.target.value && setFrom(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1 block text-[13px] text-muted">Back on (optional)</span>
          <input type="date" className="field" value={to} min={from} onChange={(e) => setTo(e.target.value)} aria-invalid={bad} />
        </label>
      </div>
      <p className="mt-2 text-[12.5px] text-faint">{to ? `Break ${fmtShort(from)} to ${fmtShort(to)}.` : 'No end date: tap “I’m back” when you return.'} Up to 6 days back, for when you forgot to set it.</p>
      <button type="button" className="btn-primary mt-4 w-full" disabled={bad} onClick={save}>Start break</button>
      {upcoming.length > 0 && (
        <ul className="mt-4 space-y-2">
          {upcoming.map((p) => (
            <li key={p.from} className="flex items-center gap-2 text-[13px]">
              <span className="flex-1">{reasonLabel(p.reason)}: {fmtShort(p.from)}{p.to ? ` to ${fmtShort(p.to)}` : ''}</span>
              <button type="button" className="btn-quiet !min-h-[36px] text-[13px]" onClick={() => updateSettings({ pauses: settings.pauses.filter((x) => x !== p) })}>Cancel</button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}
