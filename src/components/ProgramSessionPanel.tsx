import { useState } from 'react';
import { formatDuration } from '../models/duration';
import { describeProgramExercise, type Program, type ProgramExercise } from '../models/program';
import { describeStrengthSeries, type Series, type StrengthSeries } from '../models/series';
import { filterBySession, findLastPerformance } from '../stats/seriesStats';
import { unlockSound } from '../device/signal';
import { ExerciseTimer } from './ExerciseTimer';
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
  const [timer, setTimer] = useState<{ id: number; exercise: ProgramExercise } | null>(null);

  const sessionSeries = filterBySession(series, sessionId);

  function getDoneSeries(exercise: ProgramExercise): StrengthSeries[] {
    return sessionSeries.filter(
      (s): s is StrengthSeries =>
        s.kind === 'strength' && s.exerciseName === exercise.exerciseName
    );
  }

  function getLastPerformance(exercise: ProgramExercise): StrengthSeries | null {
    return findLastPerformance(series, exercise.exerciseName, exercise.equipmentType);
  }

  function startTimer(exercise: ProgramExercise) {
    unlockSound();
    setTimer((previous) => ({ id: (previous?.id ?? 0) + 1, exercise }));
  }

  function handleSeriesAdded() {
    setSelected(null);
    onSeriesAdded();
  }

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
            const last = getLastPerformance(exercise);

            return (
              <li key={index} className={isDone ? 'exercise-done' : undefined}>
                <div className="series-entry-name">
                  {isDone && '✓ '}
                  {exercise.exerciseName}
                </div>
                <div className="series-entry-data">{describeProgramExercise(exercise)}</div>
                {!isDone && last && (
                  <div className="series-entry-date">
                    Dernière fois : {describeStrengthSeries(last)}
                  </div>
                )}
                {doneSeries.map((s) => (
                  <div key={s.id} className="series-entry-date">
                    Fait : {describeStrengthSeries(s)}
                  </div>
                ))}
                <div className="series-actions">
                  <button onClick={() => setSelected(exercise)}>
                    {isDone ? '+ Ajouter une série' : 'Saisir'}
                  </button>
                  {exercise.workSeconds !== null ? (
                    <button onClick={() => startTimer(exercise)}>Chrono</button>
                  ) : (
                    exercise.restSeconds !== null && (
                      <button onClick={() => startTimer(exercise)}>
                        Repos {formatDuration(exercise.restSeconds)}
                      </button>
                    )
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
          <SeriesForm
            initialValues={{
              exerciseName: selected.exerciseName,
              bodyPart: selected.bodyPart,
              equipmentType: selected.equipmentType,
              weightKg: getLastPerformance(selected)?.weightKg ?? null,
              reps: selected.targetReps,
              setsCount: selected.targetSets,
              durationSec: selected.workSeconds,
            }}
            onSeriesAdded={handleSeriesAdded}
          />
        </Modal>
      )}
    </>
  );
}
