import { useMemo, useState } from 'react';
import type { ExerciseKind } from '../lib/types';
import { allExercises } from '../lib/program';
import { useStore } from '../lib/store';
import { PRESETS, REGIONS, guessPreset } from '../lib/muscles';
import { Icon } from './Icon';
import { ExerciseAnim } from './ExerciseAnim';
import { Segmented, Sheet } from './ui';

/** Pick an exercise from the library, or create a new one by name. */
export function ExercisePicker({ open, title, exclude, onClose, onPick }: {
  open: boolean;
  title: string;
  exclude: Set<string>;
  onClose: () => void;
  onPick: (exerciseId: string) => void;
}) {
  const { settings, updateSettings } = useStore();
  const [q, setQ] = useState('');
  type Kind = ExerciseKind | 'bw';
  const [kind, setKind] = useState<Kind>('reps');
  const [muscle, setMuscle] = useState<string>(''); // '' = use the guess from the name
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return allExercises().filter((e) => !needle || e.name.toLowerCase().includes(needle));
  }, [q, settings.customExercises]);
  const name = q.trim();
  const exact = list.some((e) => e.name.toLowerCase() === name.toLowerCase());
  const guessed = name ? guessPreset(name) : null;
  const trains = muscle || guessed || '';

  const close = () => {
    setQ('');
    setMuscle('');
    onClose();
  };

  const create = () => {
    if (!name) return;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'exercise';
    const id = `c-${slug}-${Date.now().toString(36)}`;
    updateSettings({ customExercises: { ...settings.customExercises, [id]: { id, name: name.slice(0, 60), kind: kind === 'bw' ? 'reps' : kind, ...(kind === 'bw' ? { bodyweight: true } : {}), ...(trains ? { muscle: trains } : {}) } } });
    onPick(id);
    close();
  };

  return (
    <Sheet open={open} onClose={close} title={title}>
      <label className="relative block">
        <span className="sr-only">Search or name a new exercise</span>
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search or type a new exercise"
          className="field !pl-10"
          enterKeyHint="search"
        />
        <Icon name="plan" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
      </label>

      {name && !exact && (
        <div className="mt-3 rounded-2xl border border-line p-3">
          <div className="text-[13px] text-muted mb-2">New exercise</div>
          <div className="font-semibold mb-2.5">“{name}”</div>
          <Segmented<Kind> label="Logged as" value={kind} onChange={setKind} options={[{ value: 'reps', label: 'kg × reps' }, { value: 'bw', label: 'Reps only' }, { value: 'timed', label: 'Seconds' }, { value: 'cardio', label: 'Minutes' }]} />
          <p className="mt-1.5 text-[12px] text-faint">{kind === 'bw' ? 'Bodyweight: push-ups, pull-ups, dips. You can still add kg for a belt or vest.' : kind === 'cardio' ? 'Running, cycling, skipping: minutes with a timer, plus km if you track it.' : kind === 'timed' ? 'Holds like a plank or dead hang.' : 'Weights and machines.'}</p>
          <label className="mt-3 block">
            <span className="mb-1 block text-[13px] text-muted">Trains{guessed && !muscle ? ' (guessed from the name)' : ''}</span>
            <select className="field" value={trains} onChange={(e) => setMuscle(e.target.value)}>
              <option value="">Not sure</option>
              {REGIONS.filter((r) => r !== 'Other').map((r) => (
                <optgroup key={r} label={r}>
                  {Object.entries(PRESETS).filter(([, v]) => v.region === r).map(([k, v]) => (
                    <option key={k} value={k}>{v.target}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <button type="button" className="btn-primary mt-3 w-full" onClick={create}>
            <Icon name="plus" size={18} /> Create and add
          </button>
        </div>
      )}

      <ul className="mt-3 divide-y divide-line/70">
        {list.map((e) => {
          const used = exclude.has(e.id);
          return (
            <li key={e.id}>
              <button
                type="button"
                disabled={used}
                onClick={() => {
                  onPick(e.id);
                  close();
                }}
                className="flex w-full items-center gap-3 py-1.5 text-left min-h-[48px] disabled:opacity-40"
              >
                <span className="h-12 w-12 shrink-0 rounded-xl bg-raised/70"><ExerciseAnim exerciseId={e.id} className="h-full w-full" label={false} /></span>
                <span className="flex-1">{e.name}</span>
                <span className="text-[12px] text-faint">{used ? 'In this workout' : e.kind === 'timed' ? 'seconds' : e.kind === 'cardio' ? 'minutes' : e.bodyweight ? 'bodyweight' : e.id.startsWith('c-') ? 'yours' : ''}</span>
              </button>
            </li>
          );
        })}
        {list.length === 0 && !name && <li className="py-6 text-center text-muted text-[14px]">No exercises yet.</li>}
      </ul>
    </Sheet>
  );
}
