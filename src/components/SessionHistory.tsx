import { useState } from 'react';
import type { Program } from '../models/program';
import type { Series } from '../models/series';
import type { Session } from '../models/session';
import { buildHistory } from '../stats/historyStats';
import { HistorySession } from './HistorySession';

interface SessionHistoryProps {
  series: Series[];
  sessions: Session[];
  programs: Program[];
  onSeriesChanged: () => void;
}

const PAGE_SIZE = 5;

export function SessionHistory({
  series,
  sessions,
  programs,
  onSeriesChanged,
}: SessionHistoryProps) {
  const [selectedTitle, setSelectedTitle] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const history = buildHistory(series, sessions, programs);
  const titles = Array.from(new Set(history.map((entry) => entry.title)));
  // Le filtre s'efface si la dernière séance de ce nom vient d'être supprimée
  const activeTitle = titles.includes(selectedTitle) ? selectedTitle : '';
  const filtered = activeTitle ? history.filter((e) => e.title === activeTitle) : history;

  if (history.length === 0) {
    return (
      <div className="panel">
        <p>Aucune séance enregistrée pour l'instant.</p>
      </div>
    );
  }

  return (
    <div className="panel">
      <h2>Mes séances</h2>

      {titles.length > 1 && (
        <select
          className="history-filter"
          aria-label="Filtrer par programme"
          value={activeTitle}
          onChange={(e) => {
            setSelectedTitle(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
        >
          <option value="">Toutes les séances</option>
          {titles.map((title) => (
            <option key={title} value={title}>
              {title}
            </option>
          ))}
        </select>
      )}

      <ul className="series-list">
        {filtered.slice(0, visibleCount).map((entry) => (
          <HistorySession
            key={entry.id}
            entry={entry}
            history={history}
            onSeriesChanged={onSeriesChanged}
          />
        ))}
      </ul>

      {filtered.length > visibleCount && (
        <div className="series-actions">
          <button onClick={() => setVisibleCount(visibleCount + PAGE_SIZE)}>Voir plus</button>
        </div>
      )}
    </div>
  );
}
