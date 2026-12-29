import { useState } from 'react';
import type { Program } from '../models/program';
import type { Series } from '../models/series';
import type { Session } from '../models/session';
import { filterByExercise, getUniqueExerciseNames } from '../stats/seriesStats';
import { ExerciseFilter } from './ExerciseFilter';
import { ProgressChart } from './ProgressChart';
import { SeriesList } from './SeriesList';
import { SessionHistory } from './SessionHistory';

interface HistoryPageProps {
  series: Series[];
  sessions: Session[];
  programs: Program[];
  onSeriesChanged: () => void;
}

export function HistoryPage({ series, sessions, programs, onSeriesChanged }: HistoryPageProps) {
  const [view, setView] = useState<'sessions' | 'exercises'>('sessions');
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);

  return (
    <>
      <div className="view-toggle">
        <button aria-pressed={view === 'sessions'} onClick={() => setView('sessions')}>
          Séances
        </button>
        <button aria-pressed={view === 'exercises'} onClick={() => setView('exercises')}>
          Exercices
        </button>
      </div>

      {view === 'sessions' ? (
        <SessionHistory
          series={series}
          sessions={sessions}
          programs={programs}
          onSeriesChanged={onSeriesChanged}
        />
      ) : (
        <>
          <div className="panel">
            <ExerciseFilter
              exerciseNames={getUniqueExerciseNames(series)}
              selected={selectedExercise}
              onChange={setSelectedExercise}
            />
          </div>
          <ProgressChart series={series} exerciseName={selectedExercise} />
          {selectedExercise && (
            <SeriesList
              series={filterByExercise(series, selectedExercise)}
              onSeriesChanged={onSeriesChanged}
            />
          )}
        </>
      )}
    </>
  );
}
