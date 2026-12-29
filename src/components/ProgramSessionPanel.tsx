import { useState } from 'react';
import { formatDuration } from '../models/duration';
import {
  describeProgramExercise,
  type Program,
  type ProgramExercise,
  type ProgramStrengthExercise,
} from '../models/program';
import { describeSeries, type Series } from '../models/series';
import { filterBySession, findLastPerformance } from '../stats/seriesStats';
import { unlockSound } from '../device/signal';
import { ExerciseTimer } from './ExerciseTimer';
import { CardioForm } from './CardioForm';
import { Modal } from './Modal';
import { SeriesForm } from './SeriesForm';

interface ProgramSessionPanelProps {
  program: Program;
  sessionId: string;
  series: Series[];
  onSeriesAdded: () => void;
}

export function ProgramSessionPanel({
  program,
  sessionId,
  series,
  onSeriesAdded,
}: ProgramSessionPanelProps) {
  const [selected, setSelected] = useState<ProgramExercise | null>(null);
  // L'id change à chaque lancement pour repartir d'un chrono neuf
  const [timer, setTimer] = useState<{ id: number; exercise: ProgramStrengthExercise } | null>(null);

  const sessionSeries = filterBySession(series, sessionId);

  function getDoneSeries(exercise: ProgramExercise): Series[] {
    return sessionSeries.filter(
      (s) => s.kind === (exercise.kind ?? 'strength') && s.exerciseName === exercise.exerciseName
    );
  }

  function startTimer(exercise: ProgramStrengthExercise) {
    unlockSound();
    setTimer((previous) => ({ id: (previous?.id ?? 0) + 1, exercise }));
  }

  function handleSeriesAdded() {
    setSelected(null);
    onSeriesAdded();
  }

  const lastSelected = selected && findLastPerformance(series, selected);
  const doneCount = program.exercises.filter((e) => getDoneSeries(e).length > 0).length;

  return (
    <>
      <div className="panel">
        <h2>{program.name}</h2>
        <p>
          {doneCount} / {program.exercises.length} exercices faits
        </p>

        <ul className="series-list">
          {program.exercises.map((exercise, index) => {
            const doneSeries = getDoneSeries(exercise);
            const isDone = doneSeries.length > 0;
            const last = findLastPerformance(series, exercise);

            return (
              <li key={index} className={isDone ? 'exercise-done' : undefined}>
                <div className="series-entry-name">
                  {isDone && '✓ '}
                  {exercise.exerciseName}
                </div>
                <div className="series-entry-data">{describeProgramExercise(exercise)}</div>
                {!isDone && last && (
                  <div className="series-entry-date">
                    Dernière fois : {describeSeries(last)}
                  </div>
                )}
                {doneSeries.map((s) => (
                  <div key={s.id} className="series-entry-date">
                    Fait : {describeSeries(s)}
                  </div>
                ))}
                <div className="series-actions">
                  <button onClick={() => setSelected(exercise)}>
                    {isDone ? '+ Ajouter' : 'Saisir'}
                  </button>
                  {exercise.kind !== 'cardio' && exercise.workSeconds !== null && (
                    <button onClick={() => startTimer(exercise)}>Chrono</button>
                  )}
                  {exercise.kind !== 'cardio' &&
                    exercise.workSeconds === null &&
                    exercise.restSeconds !== null && (
                      <button onClick={() => startTimer(exercise)}>
                        Repos {formatDuration(exercise.restSeconds)}
                      </button>
                    )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {timer && (
        <ExerciseTimer
          key={timer.id}
          exercise={timer.exercise}
          onLog={() => {
            setSelected(timer.exercise);
            setTimer(null);
          }}
          onClose={() => setTimer(null)}
        />
      )}

      {selected && (
        <Modal onClose={() => setSelected(null)}>
          <h2>{selected.exerciseName}</h2>
          <p>{describeProgramExercise(selected)}</p>
          {selected.kind === 'cardio' ? (
            <CardioForm initialValues={selected} onSeriesAdded={handleSeriesAdded} />
          ) : (
            <SeriesForm
              initialValues={{
                exerciseName: selected.exerciseName,
                bodyPart: selected.bodyPart,
                equipmentType: selected.equipmentType,
                weightKg: lastSelected?.kind === 'strength' ? lastSelected.weightKg : null,
                reps: selected.targetReps,
                setsCount: selected.targetSets,
                durationSec: selected.workSeconds,
              }}
              onSeriesAdded={handleSeriesAdded}
            />
          )}
        </Modal>
      )}
    </>
  );
}
