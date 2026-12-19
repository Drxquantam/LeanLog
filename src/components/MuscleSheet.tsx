import { getExercise } from '../lib/program';
import { MUSCLE_NAME, PRESETS, REGIONS, muscleOf, guessPreset } from '../lib/muscles';
import { useStore } from '../lib/store';
import { BodyMap, BodyFigure, bestView } from './BodyMap';
import { Sheet } from './ui';
import { ExerciseAnim } from './ExerciseAnim';
import { has3D } from '../lib/render3d';

/** Small figure beside an exercise name: the main muscle lit up. Tap for the full view. */
export function MuscleThumb({ exerciseId, onOpen }: { exerciseId: string; onOpen: () => void }) {
  const m = muscleOf(exerciseId);
  const custom = exerciseId.startsWith('c-');
  return (
    <button type="button" onClick={onOpen} className="-ml-1 mt-1 flex items-center gap-2 rounded-lg py-0.5 pl-1 pr-2 text-left hover:bg-raised" aria-label={`Muscles worked: ${m.target || 'not set'}. Show body map`}>
      <BodyFigure view={bestView(m.primary)} primary={m.primary} secondary={m.secondary} className="h-11 w-auto shrink-0" />
      <span className="min-w-0">
        <span className="block text-[12.5px] font-semibold leading-snug text-accent">{m.target || 'Set the muscle'}</span>
        {m.primary.length > 0 && (
          <span className="block text-[11.5px] leading-snug text-faint">
            {m.secondary.length ? `Also works ${m.secondary.slice(0, 3).map((x) => MUSCLE_NAME[x].replace(/ \(.*\)/, '').toLowerCase()).join(', ')}` : `${m.region} only`}
          </span>
        )}
        {custom && m.primary.length === 0 && <span className="block text-[11.5px] text-faint">Tap to choose what it trains</span>}
      </span>
    </button>
  );
}

/** Full body map for one exercise; exercises the user created can have their muscle changed here. */
export function MuscleSheet({ exerciseId, onClose }: { exerciseId: string | null; onClose: () => void }) {
  const { settings, updateSettings } = useStore();
  if (!exerciseId) return null;
  const ex = getExercise(exerciseId);
  const m = muscleOf(exerciseId);
  const custom = exerciseId.startsWith('c-') && ex;
  const chosen = ex?.muscle ?? (ex ? guessPreset(ex.name) : null);
  const setMuscle = (key: string) => {
    if (!ex) return;
    updateSettings({ customExercises: { ...settings.customExercises, [ex.id]: { ...ex, muscle: key } } });
  };
  return (
    <Sheet open onClose={onClose} title={ex?.name ?? 'Exercise'}>
      <div className="mb-4 rounded-3xl bg-raised/60 p-2">
        <ExerciseAnim exerciseId={exerciseId} className="mx-auto block aspect-square w-full max-w-[300px]" live />
        <p className="pb-1 text-center text-[12px] text-faint">{has3D() ? 'Drag to spin · glowing parts are the muscles doing the work' : 'Glowing parts are the muscles doing the work'}</p>
      </div>
      <p className="text-[15px] font-semibold text-accent">{m.target || 'Muscle not set'}</p>
      {m.primary.length > 0 && (
        <p className="mt-1 text-[13.5px] text-muted">
          Main: {m.primary.map((x) => MUSCLE_NAME[x]).join(', ')}
          {m.secondary.length > 0 && <> · Helps: {m.secondary.map((x) => MUSCLE_NAME[x]).join(', ')}</>}
        </p>
      )}
      <div className="mt-5">
        <BodyMap primary={m.primary} secondary={m.secondary} />
      </div>
      {custom && (
        <div className="mt-6 pb-4">
          <h3 className="text-[13px] font-semibold uppercase tracking-[0.1em] text-faint">What does it train?</h3>
          {REGIONS.filter((r) => r !== 'Other').map((region) => {
            const keys = Object.entries(PRESETS).filter(([, v]) => v.region === region);
            if (!keys.length) return null;
            return (
              <div key={region} className="mt-3">
                <div className="mb-1.5 text-[12.5px] text-muted">{region}</div>
                <div className="flex flex-wrap gap-2">
                  {keys.map(([key, v]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setMuscle(key)}
                      aria-pressed={chosen === key}
                      className={`chip !h-9 !px-3 text-[13px] ${chosen === key ? '!border-accent !bg-accent/15 !text-accent font-semibold' : ''}`}
                    >
                      {v.target.replace(/ ·.*/, '')}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Sheet>
  );
}
