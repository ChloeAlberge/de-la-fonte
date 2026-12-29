import { useState } from 'react';
import { describeSeries } from '../models/series';
import {
  computeProgress,
  formatHistoryDate,
  formatSessionDuration,
  groupByExercise,
  type HistoryEntry,
} from '../stats/historyStats';
import { SeriesListItem } from './SeriesList';

interface HistorySessionProps {
  entry: HistoryEntry;
  // Historique complet, pour retrouver la fois précédente
  history: HistoryEntry[];
  onSeriesChanged: () => void;
}

export function HistorySession({ entry, history, onSeriesChanged }: HistorySessionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const groups = groupByExercise(entry.series);
  const summary = [
    formatHistoryDate(entry.date),
    ...(entry.session ? [formatSessionDuration(entry.session)] : []),
    `${groups.length} exercice${groups.length > 1 ? 's' : ''}`,
  ].join(', ');

  return (
    <li>
      <button
        className="history-toggle"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>
          <span className="series-entry-name">{entry.title}</span>
          <span className="series-entry-date">{summary}</span>
        </span>
        <span aria-hidden="true">{isOpen ? '▴' : '▾'}</span>
      </button>

      {isOpen && (
        <div className="history-details">
          {isEditing ? (
            <ul className="series-list">
              {entry.series.map((s) => (
                <li key={s.id}>
                  <SeriesListItem entry={s} onChanged={onSeriesChanged} />
                </li>
              ))}
            </ul>
          ) : (
            groups.map((group) => {
              const progress = computeProgress(history, entry.id, group);

              return (
                <div key={group.key} className="history-exercise">
                  <div className="history-exercise-title">
                    <span className="series-entry-name">{group.name}</span>
                    {progress && (
                      <span className={`progress-${progress.trend}`}>{progress.label}</span>
                    )}
                  </div>
                  {group.series.map((s) => (
                    <div key={s.id} className="series-entry-data">
                      {describeSeries(s)}
                    </div>
                  ))}
                </div>
              );
            })
          )}

          <div className="series-actions">
            <button onClick={() => setIsEditing(!isEditing)}>
              {isEditing ? 'Terminer les corrections' : 'Corriger une saisie'}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
