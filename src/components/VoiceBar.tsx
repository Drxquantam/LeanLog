import { useCallback, useEffect, useRef, useState } from 'react';
import type { LogDay, Prescription, SetEntry, Settings } from '../lib/types';
import { allExercises, exerciseName, fmtPace, fmtSetFor, getExercise, isCardio, isTimed } from '../lib/program';
import { useStore } from '../lib/store';
import { muscleOf } from '../lib/muscles';
import { bestCommand, cardioNumbers, suspicious, type Command, type DailyField } from '../lib/voice';
import { keepAwake, listen, phoneWaveBroke, speak, speechSupported, type ListenError } from '../lib/speech';
import { bestE1RM, dayVolume, epley1RM, fmtKg, isLogged, loggedSetCount, topSet } from '../lib/calc';
import { lastSession, sessionsFor } from '../lib/logs';
import { fmtShort } from '../lib/date';
import { navigate } from '../lib/router';
import { Icon } from './Icon';
import { Waveform } from './Waveform';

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
const show = (s: SetEntry, timed: boolean) => (s.d || (s.w === null && !timed && (s.r ?? 0) % 1 !== 0) ? `${s.r} min${s.d ? ` · ${s.d} km` : ''}` : timed ? `${s.r} sec` : s.w !== null && s.w > 0 ? `${fmtKg(s.w)} kg × ${s.r}` : `${s.r} reps`);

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
  const { updateSettings } = useStore();
  const supported = speechSupported();
  const lang = settings.voiceLang;

  useEffect(() => (active ? keepAwake() : undefined), [active]);
  useEffect(() => () => stopRef.current?.(), []);

  /** Logged sets and other routine saves are silent: a short buzz and a toast, no voice. */
  const buzz = () => navigator.vibrate?.(30);
  const speakingAt = useRef(0);
  const soundOn = useRef(false);
  const speaking = useCallback(() => soundOn.current || performance.now() - speakingAt.current < 700, []);
  // Success toasts fade on their own; questions and warnings stay until dealt with.
  useEffect(() => {
    if (!toast || toast.tone !== 'ok' || confirm) return;
    const t = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(t);
  }, [toast, confirm]);
  const reply = useCallback((text: string) => (live.current.settings.voiceReplies ? speak(text, 'en-IN') : Promise.resolve()), []);

  const rowsOf = (exerciseId: string): SetEntry[] => {
    const { log: l, items: its } = live.current;
    // Exercises outside today's plan start with one row; more are added as sets are logged.
    const planned = its.find((p) => p.exerciseId === exerciseId)?.sets ?? 1;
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
    const added = !live.current.items.some((p) => p.exerciseId === exerciseId) && !live.current.log.ex[exerciseId];
    setToast({ heard, text: `${added ? 'Added · ' : ''}${name} · set ${i + 1}: ${show(row, timed)}`, tone: 'ok', undo: true });
    // Planned exercises hand over to the next one once their sets are done; an exercise you added
    // yourself keeps the focus, so "20 kg 10 reps" without a name keeps logging to it.
    const plan = live.current.items.find((p) => p.exerciseId === exerciseId);
    const extra = !plan || plan.target === '–';
    if (!extra && rows.every(isLogged)) onFocus(null);
    else onFocus(exerciseId);
    buzz();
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
        // A name we don't know: ask, never drop it into the exercise on screen.
        if (cmd.unnamed && !cmd.exerciseId) {
          const label = cmd.unnamed.replace(/(^|\s)(\p{L})/gu, (_, sp: string, c: string) => sp + c.toUpperCase()).slice(0, 40);
          const onScreen = target(null);
          const q = `Add “${label}” as a new exercise?`;
          setConfirm({
            question: q,
            options: [
              {
                label: `Add “${label}”`,
                run: () => {
                  const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'exercise';
                  const id = `c-${slug}-${Date.now().toString(36)}`;
                  updateSettings({ customExercises: { ...live.current.settings.customExercises, [id]: { id, name: label, kind: 'reps' } } });
                  runCommand({ ...cmd, exerciseId: id, unnamed: undefined }, heard);
                },
              },
              ...(onScreen ? [{ label: `Log to ${exerciseName(onScreen)}`, run: () => runCommand({ ...cmd, exerciseId: onScreen, unnamed: undefined }, heard) }] : []),
            ],
          });
          setToast({ heard, text: q, tone: 'warn' });
          void reply(q);
          return;
        }
        const id = target(cmd.exerciseId);
        if (!id) return;
        if (isCardio(id)) {
          const { min, km } = cardioNumbers(heard);
          if (min === null || min <= 0) {
            setToast({ heard, text: `${exerciseName(id)}: how many minutes?`, tone: 'warn' });
            void reply('How many minutes?');
            return;
          }
          const rows = rowsOf(id);
          let i = rows.findIndex((x) => !isLogged(x));
          if (i < 0) { rows.push({ w: null, r: null }); i = rows.length - 1; }
          rows[i] = { w: null, r: min, ...(km ? { d: km } : {}) };
          writeSets(id, rows);
          onSetLogged();
          const txt = fmtSetFor(id, rows[i]!) + (km ? ` · ${fmtPace(min, km)}` : '');
          setToast({ heard, text: `${exerciseName(id)}: ${txt}`, tone: 'ok', undo: true });
          onFocus(id);
          buzz();
          return;
        }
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
        buzz();
        return;
      }
      case 'undo': {
        const u = undoStack.current.pop();
        if (!u) {
          setToast({ heard, text: 'Nothing to undo.', tone: 'warn' });
          buzz();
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
        buzz();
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
        buzz();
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
        if (cmd.what === 'reps') {
          const last = lastSession(ls, id, date);
          if (!last) {
            setToast({ heard, text: `No earlier ${name} sessions yet.`, tone: 'ok' });
            void reply(`This is your first ${name}.`);
            return;
          }
          const reps = last.sets.map((s) => s.r ?? 0).filter((r) => r > 0);
          const lo = Math.min(...reps), hi = Math.max(...reps);
          const unit = timed ? 'seconds' : 'reps';
          const range = lo === hi ? `${lo} ${unit}` : `${lo} to ${hi} ${unit}`;
          setToast({ heard, text: `${name}, ${fmtShort(last.date)}: ${range} · ${last.sets.map((s) => show(s, timed)).join(', ')}`, tone: 'ok' });
          void reply(`${name}, last time: ${last.sets.length} sets of ${range}.`);
          return;
        }
        // Every session including what is logged today.
        const all = sessionsFor([...ls.filter((x) => x.date !== date), l], id);
        if (cmd.what === 'pr') {
          let best: { set: SetEntry; date: string; score: number } | null = null;
          for (const se of all) {
            for (const st of se.sets) {
              if (!isLogged(st)) continue;
              const score = timed || st.w === null || st.w <= 0 ? st.r ?? 0 : epley1RM(st.w, st.r ?? 0);
              if (!best || score > best.score) best = { set: st, date: se.date, score };
            }
          }
          if (!best) {
            setToast({ heard, text: `No ${name} sets logged yet.`, tone: 'ok' });
            void reply(`No ${name} sets logged yet.`);
            return;
          }
          const when = best.date === date ? 'today' : fmtShort(best.date);
          const est = !timed && best.set.w ? ` · est. 1-rep max ${fmtKg(Math.round(best.score * 2) / 2)} kg` : '';
          setToast({ heard, text: `${name} PR: ${show(best.set, timed)} (${when})${est}`, tone: 'ok' });
          void reply(`Your ${name} best is ${say(best.set, timed)}, ${best.date === date ? 'today' : `on ${fmtShort(best.date)}`}.`);
          return;
        }
        if (cmd.what === 'chart') {
          try {
            sessionStorage.setItem('leanlog.progressLift', id);
            sessionStorage.setItem('leanlog.progressTab', 'strength');
          } catch { /* ignore */ }
          const n = all.length;
          setToast({ heard, text: `Opening ${name} progress · ${n} session${n === 1 ? '' : 's'}`, tone: 'ok' });
          void reply(n ? `Here is your ${name} progress.` : `No ${name} sessions yet. Opening progress.`);
          window.setTimeout(() => navigate({ name: 'progress' }), 600);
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
        buzz();
        return;
      }
      case 'unknown':
        return;
    }
  };

  const onHeard = (alternatives: string[]) => {
    const { command, heard } = bestCommand(
      alternatives,
      live.current.items.map((p) => ({ id: p.exerciseId, name: exerciseName(p.exerciseId) })),
      allExercises().map((e) => ({ id: e.id, name: e.name })),
    );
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
    soundOn.current = false;
    const l = listen(
      lang,
      (text) => {
        speakingAt.current = performance.now();
        setInterim(text);
      },
      (on) => {
        soundOn.current = on;
        if (on) speakingAt.current = performance.now();
      },
    );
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
        // The live waveform may have taken the mic from the speech engine: stop doing that on this phone.
        if (e === 'audio-capture') phoneWaveBroke();
        setError(
          e === 'not-allowed'
            ? 'Microphone blocked. Allow the mic for this site in your browser settings.'
            : e === 'network'
              ? 'Voice needs internet in this browser (speech is processed by your browser’s service).'
              : e === 'audio-capture'
                ? 'Couldn’t use the microphone. Tap the mic to try again.'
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
  const card = !listening && (confirm || error || toast);

  return (
    <div
      className="fixed inset-x-0 z-30 flex flex-col items-center gap-2 px-3 pointer-events-none"
      style={{ bottom: 'calc(var(--tabbar-h) + env(safe-area-inset-bottom) + var(--dock-extra, 0px) + 74px)' }}
    >
      {card && (
        <div role="status" aria-live="polite" className="pointer-events-auto w-full max-w-[440px] rounded-2xl border border-line/80 bg-surface/95 px-3.5 py-2.5 shadow-lg backdrop-blur fade-enter">
          {error ? (
            <p className="text-[13.5px]">{error}</p>
          ) : confirm ? (
            <div>
              {toast?.heard && <div className="truncate text-[11.5px] text-faint">“{toast.heard}”</div>}
              <p className="text-[14.5px] font-semibold">{confirm.question}</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {confirm.options.map((o) => (
                  <button key={o.label} type="button" className="btn-outline !min-h-[44px] text-[13.5px]" onClick={() => { setConfirm(null); o.run(); }}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          ) : toast ? (
            <div className="flex items-center gap-2.5">
              {toast.tone === 'ok' && <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/15 text-accent"><Icon name="check" size={14} /></span>}
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold leading-snug">{toast.text}</p>
                {toast.heard && <div className="truncate text-[11.5px] text-faint">“{toast.heard}”</div>}
              </div>
              {toast.undo && (
                <button type="button" className="shrink-0 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-accent hover:bg-accent/10" onClick={undoLast}>Undo</button>
              )}
            </div>
          ) : null}
        </div>
      )}

      {listening ? (
        <div className="pointer-events-auto flex flex-col items-center gap-2 fade-enter">
          <p className="max-w-[320px] truncate rounded-full bg-black/70 px-3 py-1 text-[13px] text-white/90 backdrop-blur" aria-live="polite">
            {interim || (focusName ? `${focusName}${focusMuscle ? ` · ${focusMuscle}` : ''}` : 'Listening…')}
          </p>
          <button
            type="button"
            onClick={toggle}
            aria-label="Stop listening"
            className="flex h-14 items-center gap-3 rounded-full bg-black/90 pl-5 pr-2 shadow-2xl ring-1 ring-white/10 backdrop-blur voice-pop"
          >
            <Waveform active={listening} speaking={speaking} />
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white">
              <span className="h-3 w-3 rounded-[3px] bg-white" />
            </span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={toggle}
          aria-label="Log by voice"
          title="Log by voice"
          className={`pointer-events-auto self-end grid h-12 w-12 place-items-center rounded-full shadow-lg ring-1 transition-all active:scale-95 ${active ? 'bg-black/85 text-white ring-white/10' : 'bg-surface/90 text-fg ring-line backdrop-blur'}`}
        >
          <Icon name="mic" size={22} />
        </button>
      )}
    </div>
  );
}
