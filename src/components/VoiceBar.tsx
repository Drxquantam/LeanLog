import { useCallback, useEffect, useRef, useState } from 'react';
import type { LogDay, Prescription, SetEntry, Settings } from '../lib/types';
import { exerciseName, getExercise, isTimed } from '../lib/program';
import { muscleOf } from '../lib/muscles';
import { bestCommand, suspicious, type Command, type DailyField } from '../lib/voice';
import { keepAwake, listen, speak, speechSupported, type ListenError } from '../lib/speech';
import { bestE1RM, dayVolume, fmtKg, isLogged, loggedSetCount, topSet } from '../lib/calc';
import { lastSession, sessionsFor } from '../lib/logs';
import { fmtShort } from '../lib/date';
import { Icon } from './Icon';

interface Props {
  date: string;
  /** The day's exercises in screen order (grouped by body part, then abs). */
  items: Prescription[];
  log: LogDay;
  logs: LogDay[];
  settings: Settings;
  update: (fn: (l: LogDay) => LogDay) => void;
  onSetLogged: () => void;
  /** Exercise voice will fill next; highlighted on screen. */
  focus: string | null;
  onFocus: (exerciseId: string | null) => void;
  active: boolean;
  onActive: (on: boolean) => void;
}

type Toast = { heard: string; text: string; tone: 'ok' | 'warn'; undo?: boolean };
type Confirm = { question: string; options: { label: string; run: () => void }[] };
type Pending = { exerciseId: string; w: number | null };
type Undo = { kind: 'sets'; exerciseId: string; prev: SetEntry[] | undefined } | { kind: 'daily'; field: DailyField; prev: number | null } | { kind: 'done'; prev: boolean };

const DAILY_LABEL: Record<DailyField, string> = { steps: 'Steps', cal: 'Calories', protein: 'Protein', weight: 'Body weight' };
const say = (s: SetEntry, timed: boolean) => (timed ? `${s.r} seconds` : s.w !== null && s.w > 0 ? `${fmtKg(s.w)} by ${s.r}` : `${s.r} reps`);
const show = (s: SetEntry, timed: boolean) => (timed ? `${s.r} sec` : s.w !== null && s.w > 0 ? `${fmtKg(s.w)} kg × ${s.r}` : `${s.r} reps`);

/** First exercise on screen that still has an empty set row. */
export function firstOpen(items: Prescription[], log: LogDay): string | null {
  for (const p of items) {
    const rows = log.ex[p.exerciseId];
    if (!rows) return p.exerciseId;
    if (rows.some((s) => !isLogged(s))) return p.exerciseId;
  }
  return null;
}

/**
 * Voice logging for a day: tap the mic, say "20 kg 10 reps" (or Hinglish), hear it back.
 * Nothing is saved without being shown and spoken back, odd numbers are confirmed first,
 * and every change can be undone.
 */
export function VoiceBar({ date, items, log, logs, settings, update, onSetLogged, focus, onFocus, active, onActive }: Props) {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [toast, setToast] = useState<Toast | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [error, setError] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const undoStack = useRef<Undo[]>([]);
  const pending = useRef<Pending | null>(null);
  const misses = useRef(0);
  const live = useRef({ log, logs, items, focus, settings });
  live.current = { log, logs, items, focus, settings };
  const supported = speechSupported();
  const lang = settings.voiceLang;

  useEffect(() => (active ? keepAwake() : undefined), [active]);
  useEffect(() => () => stopRef.current?.(), []);

  const reply = useCallback((text: string) => (live.current.settings.voiceReplies ? speak(text, 'en-IN') : Promise.resolve()), []);

  const rowsOf = (exerciseId: string): SetEntry[] => {
    const { log: l, items: its } = live.current;
    const planned = its.find((p) => p.exerciseId === exerciseId)?.sets ?? 3;
    return (l.ex[exerciseId] ?? Array.from({ length: planned }, () => ({ w: null, r: null }))).map((s) => ({ ...s }));
  };

  const previousWeight = (exerciseId: string, rows: SetEntry[]): number | null => {
    for (let i = rows.length - 1; i >= 0; i--) {
      const s = rows[i];
      if (s && isLogged(s) && s.w !== null && s.w > 0) return s.w;
    }
    const last = lastSession(live.current.logs, exerciseId, date);
    const top = last ? topSet(last.sets) : null;
    return top?.w ?? live.current.settings.baselines[exerciseId]?.w ?? null;
  };

  const writeSets = (exerciseId: string, rows: SetEntry[]) => {
    undoStack.current.push({ kind: 'sets', exerciseId, prev: live.current.log.ex[exerciseId] });
    update((l) => ({ ...l, ex: { ...l.ex, [exerciseId]: rows } }));
  };

  const commitSet = (exerciseId: string, w: number | null, r: number, heard: string) => {
    const rows = rowsOf(exerciseId);
    const timed = isTimed(exerciseId);
    const bw = getExercise(exerciseId)?.bodyweight === true;
    let i = rows.findIndex((s) => !isLogged(s));
    if (i < 0) {
      rows.push({ w: null, r: null });
      i = rows.length - 1;
    }
    const row = rows[i] as SetEntry;
    row.w = timed || bw ? (w ?? row.w) : (w ?? row.w ?? previousWeight(exerciseId, rows));
    row.r = r;
    writeSets(exerciseId, rows);
    onSetLogged();
    pending.current = null;
    const name = exerciseName(exerciseId);
    setToast({ heard, text: `${name} · set ${i + 1}: ${show(row, timed)}`, tone: 'ok', undo: true });
    if (rows.every(isLogged)) onFocus(null); // move on to the next exercise with empty sets
    else onFocus(exerciseId);
    void reply(`Set ${i + 1}, ${say(row, timed)}. Logged.`);
  };

  /** Ask before saving numbers that don't fit this exercise's history. */
  const checkThenCommit = (exerciseId: string, w: number | null, r: number, heard: string) => {
    const rows = rowsOf(exerciseId);
    const odd = isTimed(exerciseId) ? (r > 600 ? `${r} seconds` : null) : suspicious(w, r, previousWeight(exerciseId, rows));
    if (!odd) return commitSet(exerciseId, w, r, heard);
    const q = `Did you say ${odd}?`;
    setConfirm({
      question: q,
      options: [
        { label: `Yes, save ${odd}`, run: () => commitSet(exerciseId, w, r, heard) },
        { label: 'No, say it again', run: () => void start() },
      ],
    });
    void reply(q);
  };

  const askReps = (exerciseId: string, w: number, heard: string) => {
    pending.current = { exerciseId, w };
    setToast({ heard, text: `${exerciseName(exerciseId)}: ${fmtKg(w)} kg. How many reps?`, tone: 'warn' });
    void reply('How many reps?').then(() => start());
  };

  const runCommand = (cmd: Command, heard: string) => {
    const { log: l, logs: ls, items: its } = live.current;
    const target = (id: string | null | undefined) => id ?? live.current.focus ?? firstOpen(its, l) ?? its[its.length - 1]?.exerciseId ?? null;
    misses.current = 0;

    // Answer to "How many reps?"
    const p = pending.current;
    if (p && cmd.kind === 'set' && cmd.w === null && (cmd.r !== null || cmd.bare !== undefined)) {
      return checkThenCommit(p.exerciseId, p.w, (cmd.r ?? cmd.bare) as number, heard);
    }
    pending.current = null;

    switch (cmd.kind) {
      case 'set': {
        const id = target(cmd.exerciseId);
        if (!id) return;
        const timed = isTimed(id);
        const bw = getExercise(id)?.bodyweight === true;
        if (cmd.bare !== undefined) {
          if (timed || bw) return checkThenCommit(id, null, cmd.bare, heard);
          const n = cmd.bare;
          const q = `Was ${fmtKg(n)} the weight or the reps?`;
          setConfirm({
            question: q,
            options: [
              { label: `${fmtKg(n)} kg`, run: () => askReps(id, n, heard) },
              { label: `${fmtKg(n)} reps`, run: () => checkThenCommit(id, null, n, heard) },
            ],
          });
          void reply(q);
          return;
        }
        if (cmd.r === null) {
          if (timed || bw) return checkThenCommit(id, null, cmd.w as number, heard);
          return askReps(id, cmd.w as number, heard);
        }
        return checkThenCommit(id, cmd.w, cmd.r, heard);
      }
      case 'same': {
        const id = target(cmd.exerciseId);
        if (!id) return;
        const rows = rowsOf(id);
        const done = rows.filter(isLogged);
        const src = done[done.length - 1] ?? lastSession(ls, id, date)?.sets[done.length] ?? lastSession(ls, id, date)?.sets[0];
        if (!src?.r) {
          setToast({ heard, text: `Nothing to repeat yet for ${exerciseName(id)}. Say the weight and reps.`, tone: 'warn' });
          void reply('Nothing to repeat yet. Say the weight and reps.');
          return;
        }
        return commitSet(id, src.w, src.r, heard);
      }
      case 'edit': {
        const lastSets = [...undoStack.current].reverse().find((u) => u.kind === 'sets');
        const id = lastSets?.kind === 'sets' ? lastSets.exerciseId : target(null);
        if (!id) return;
        const rows = rowsOf(id);
        let i = -1;
        rows.forEach((s, k) => isLogged(s) && (i = k));
        if (i < 0) {
          setToast({ heard, text: 'No set to change yet.', tone: 'warn' });
          return;
        }
        const row = rows[i] as SetEntry;
        if (cmd.w !== null) row.w = cmd.w;
        if (cmd.r !== null) row.r = cmd.r;
        writeSets(id, rows);
        setToast({ heard, text: `Changed ${exerciseName(id)} set ${i + 1} to ${show(row, isTimed(id))}`, tone: 'ok', undo: true });
        void reply(`Changed to ${say(row, isTimed(id))}.`);
        return;
      }
      case 'undo': {
        const u = undoStack.current.pop();
        if (!u) {
          setToast({ heard, text: 'Nothing to undo.', tone: 'warn' });
          void reply('Nothing to undo.');
          return;
        }
        if (u.kind === 'sets') {
          update((x) => {
            const ex = { ...x.ex };
            if (u.prev) ex[u.exerciseId] = u.prev;
            else delete ex[u.exerciseId];
            return { ...x, ex };
          });
          onFocus(u.exerciseId);
        } else if (u.kind === 'daily') update((x) => ({ ...x, [u.field]: u.prev }));
        else update((x) => ({ ...x, done: u.prev }));
        setToast({ heard, text: 'Undone.', tone: 'ok' });
        void reply('Undone.');
        return;
      }
      case 'next':
      case 'prev': {
        const cur = target(null);
        const k = its.findIndex((x) => x.exerciseId === cur);
        const nxt = its[Math.min(its.length - 1, Math.max(0, k + (cmd.kind === 'next' ? 1 : -1)))];
        if (!nxt) return;
        onFocus(nxt.exerciseId);
        const last = lastSession(ls, nxt.exerciseId, date);
        const timed = isTimed(nxt.exerciseId);
        const name = exerciseName(nxt.exerciseId);
        setToast({ heard, text: `${name} · ${nxt.sets} × ${nxt.target}${last ? ` · last: ${last.sets.map((s) => show(s, timed)).join(', ')}` : ''}`, tone: 'ok' });
        void reply(`${name}. ${nxt.sets} sets of ${nxt.target}.${last && last.sets[0] ? ` Last time ${say(last.sets[0], timed)}.` : ''}`);
        document.getElementById(`block-${nxt.exerciseId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      case 'finish': {
        undoStack.current.push({ kind: 'done', prev: l.done });
        update((x) => ({ ...x, done: true }));
        const sets = loggedSetCount(l);
        const vol = dayVolume(l);
        setToast({ heard, text: `Workout finished · ${sets} sets · ${Math.round(vol).toLocaleString('en-IN')} kg volume`, tone: 'ok', undo: true });
        void reply(`Done. ${sets} sets, ${Math.round(vol)} kilos moved. Great work.`);
        return;
      }
      case 'ask': {
        if (cmd.what === 'left') {
          const left = its.reduce((n, x) => n + rowsOf(x.exerciseId).filter((s) => !isLogged(s)).length, 0);
          setToast({ heard, text: `${left} sets left today`, tone: 'ok' });
          void reply(left === 0 ? 'All sets done. Say finish workout.' : `${left} sets left today.`);
          return;
        }
        const id = target(cmd.exerciseId);
        if (!id) return;
        const name = exerciseName(id);
        const timed = isTimed(id);
        if (cmd.what === 'last') {
          const last = lastSession(ls, id, date);
          if (!last) {
            setToast({ heard, text: `No earlier ${name} sessions yet.`, tone: 'ok' });
            void reply(`This is your first ${name}.`);
            return;
          }
          setToast({ heard, text: `${name}, ${fmtShort(last.date)}: ${last.sets.map((s) => show(s, timed)).join(', ')}`, tone: 'ok' });
          void reply(`${name}, last time on ${fmtShort(last.date)}: ${last.sets.map((s) => say(s, timed)).join(', ')}.`);
          return;
        }
        const sessions = sessionsFor(ls, id, date);
        const first = sessions[0];
        const lastS = sessions[sessions.length - 1];
        if (!first || !lastS || sessions.length < 2) {
          setToast({ heard, text: `Not enough ${name} sessions to show progress yet.`, tone: 'ok' });
          void reply(`Log ${name} a couple more times to see progress.`);
          return;
        }
        const a = topSet(first.sets);
        const b = topSet(lastS.sets);
        const up = bestE1RM(lastS.sets) - bestE1RM(first.sets);
        const verdict = up > 0.5 ? 'Stronger' : up < -0.5 ? 'A little down' : 'Holding steady';
        const text = `${verdict}: ${a ? show(a, timed) : '–'} on ${fmtShort(first.date)} → ${b ? show(b, timed) : '–'} on ${fmtShort(lastS.date)} (${sessions.length} sessions)`;
        setToast({ heard, text: `${name} · ${text}`, tone: 'ok' });
        void reply(`${name}. ${verdict}. From ${a ? say(a, timed) : 'start'} to ${b ? say(b, timed) : 'now'} over ${sessions.length} sessions.`);
        return;
      }
      case 'daily': {
        undoStack.current.push({ kind: 'daily', field: cmd.field, prev: l[cmd.field] });
        update((x) => ({ ...x, [cmd.field]: cmd.value }));
        const unit = cmd.field === 'weight' ? ' kg' : cmd.field === 'protein' ? ' g' : cmd.field === 'cal' ? ' kcal' : '';
        setToast({ heard, text: `${DAILY_LABEL[cmd.field]}: ${cmd.value.toLocaleString('en-IN')}${unit}`, tone: 'ok', undo: true });
        void reply(`${DAILY_LABEL[cmd.field]} ${cmd.value}. Saved.`);
        return;
      }
      case 'unknown':
        return;
    }
  };

  const onHeard = (alternatives: string[]) => {
    const { command, heard } = bestCommand(alternatives, live.current.items.map((p) => ({ id: p.exerciseId, name: exerciseName(p.exerciseId) })));
    if (command.kind !== 'unknown') return runCommand(command, heard);
    misses.current++;
    if (misses.current === 1 && heard) {
      setToast({ heard, text: 'Didn’t catch that. Say it again, like “20 kg 10 reps”.', tone: 'warn' });
      void reply('Didn’t catch that. Say it again.').then(() => start());
    } else {
      // Second miss: stop asking, show what was heard, let the person type it.
      misses.current = 0;
      setToast({ heard, text: heard ? 'Still not sure what to log. Tap the set to type it, or try “20 kg 10 reps”.' : 'Heard nothing. Tap the mic and speak close to it.', tone: 'warn' });
    }
  };

  function start() {
    if (!supported) return;
    stopRef.current?.();
    setConfirm(null);
    setError(null);
    setInterim('');
    onActive(true);
    window.speechSynthesis?.cancel();
    const l = listen(lang, setInterim);
    stopRef.current = l.stop;
    setListening(true);
    l.result
      .then((alts) => {
        setListening(false);
        setInterim('');
        onHeard(alts);
      })
      .catch((e: ListenError) => {
        setListening(false);
        setInterim('');
        if (e === 'aborted') return;
        setError(
          e === 'not-allowed'
            ? 'Microphone blocked. Allow the mic for this site in your browser settings.'
            : e === 'network'
              ? 'Voice needs internet in this browser (speech is processed by your browser’s service).'
              : e === 'audio-capture'
                ? 'No microphone found.'
                : 'Voice stopped. Tap the mic to try again.',
        );
      });
  }

  const toggle = () => {
    if (listening) {
      stopRef.current?.();
      return;
    }
    start();
  };

  const undoLast = () => runCommand({ kind: 'undo' }, '');

  if (!supported) {
    return (
      <p className="mx-4 sm:mx-6 mt-3 text-[12.5px] text-faint">
        Voice logging needs Chrome (Android/desktop) or Safari. Typing works everywhere.
      </p>
    );
  }

  const focusName = focus ? exerciseName(focus) : null;
  const focusMuscle = focus ? muscleOf(focus).target : '';

  return (
    <div
      className="fixed inset-x-0 z-30 flex flex-col items-end gap-2 px-3 pointer-events-none"
      style={{ bottom: 'calc(var(--tabbar-h) + env(safe-area-inset-bottom) + var(--dock-extra, 0px) + 74px)' }}
    >
      {(toast || confirm || error || listening) && (
        <div role="status" aria-live="polite" className="pointer-events-auto w-full max-w-[520px] self-center rounded-2xl border border-line bg-surface/95 px-4 py-3 shadow-xl backdrop-blur fade-enter">
          {listening ? (
            <div>
              <div className="eyebrow">Listening{focusName ? ` · ${focusName}` : ''}</div>
              <p className="mt-1 text-[15px] font-medium min-h-[22px]">{interim || <span className="text-muted">Say “20 kg 10 reps”, “same again”, “next”, “undo”…</span>}</p>
            </div>
          ) : error ? (
            <p className="text-[13.5px]">{error}</p>
          ) : confirm ? (
            <div>
              {toast?.heard && <div className="text-[12px] text-faint">Heard: “{toast.heard}”</div>}
              <p className="text-[15px] font-semibold">{confirm.question}</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {confirm.options.map((o) => (
                  <button key={o.label} type="button" className="btn-outline !min-h-[48px] text-[14px]" onClick={() => { setConfirm(null); o.run(); }}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          ) : toast ? (
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                {toast.heard && <div className="truncate text-[12px] text-faint">Heard: “{toast.heard}”</div>}
                <p className={`text-[15px] font-semibold ${toast.tone === 'warn' ? 'text-fg' : ''}`}>
                  {toast.tone === 'ok' && <Icon name="check" size={16} className="mr-1 inline text-accent" />}
                  {toast.text}
                </p>
              </div>
              {toast.undo && (
                <button type="button" className="btn-outline !min-h-[40px] !px-3 text-[13px] shrink-0" onClick={undoLast}>Undo</button>
              )}
              <button type="button" aria-label="Dismiss" className="btn-quiet !min-h-[40px] !px-2 shrink-0" onClick={() => setToast(null)}>
                <Icon name="close" size={16} />
              </button>
            </div>
          ) : null}
        </div>
      )}

      <div className="pointer-events-auto flex items-center gap-2">
        {active && !listening && focusName && (
          <button type="button" onClick={() => onActive(false)} className="rounded-full border border-line bg-surface/95 px-3 py-1.5 text-left text-[12px] shadow backdrop-blur" aria-label="Turn voice mode off">
            <span className="block font-semibold">Next: {focusName}</span>
            {focusMuscle && <span className="block text-muted">{focusMuscle} · tap to close</span>}
          </button>
        )}
        <button
          type="button"
          onClick={toggle}
          aria-pressed={listening}
          aria-label={listening ? 'Stop listening' : 'Log by voice'}
          className={`grid h-16 w-16 place-items-center rounded-full shadow-xl transition-transform active:scale-95 ${listening ? 'bg-hiit text-on-accent voice-pulse' : 'bg-accent text-on-accent'}`}
        >
          <Icon name="mic" size={28} />
        </button>
      </div>
    </div>
  );
}
