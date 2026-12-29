import { useState } from 'react';
import { formatDuration } from '../models/duration';
import { createCircuitDraft, parseCircuitDraft } from '../models/circuit';
import { describeCardio, type Series, type EquipmentType } from '../models/series';
import { updateSeries, deleteSeries } from '../storage/seriesStorage';
import { CircuitFields } from './CircuitFields';

interface SeriesListProps {
  series: Series[];
  onSeriesChanged: () => void;
}

export function SeriesList({ series, onSeriesChanged }: SeriesListProps) {
  const sortedSeries = [...series].sort(
    (a, b) => new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime()
  );

  if (sortedSeries.length === 0) {
    return (
      <div className="panel">
        <p>Aucune série enregistrée pour l'instant.</p>
      </div>
    );
  }

  return (
    <div className="panel">
      <h2>Historique</h2>
      <ul className="series-list">
        {sortedSeries.map((entry) => (
          <li key={entry.id}>
            <SeriesListItem entry={entry} onChanged={onSeriesChanged} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SeriesListItem({ entry, onChanged }: { entry: Series; onChanged: () => void }) {
  const [isEditing, setIsEditing] = useState(false);

  function handleDelete() {
    const confirmed = window.confirm(`Supprimer "${entry.exerciseName}" ?`);
    if (!confirmed) return;

    deleteSeries(entry.id);
    onChanged();
  }

  if (isEditing) {
    return (
      <SeriesEditForm
        entry={entry}
        onCancel={() => setIsEditing(false)}
        onSaved={() => {
          setIsEditing(false);
          onChanged();
        }}
      />
    );
  }

  const date = new Date(entry.performedAt).toLocaleString();

  return (
    <div>
      <div className="series-entry-name">
        {entry.exerciseName}
        {entry.kind === 'strength' && ` (${entry.equipmentType})`}
        {entry.kind === 'cardio' && ' (cardio)'}
      </div>
      <div className="series-entry-data">
        {entry.kind === 'strength' ? (
          <>
            {entry.weightKg !== null ? `${entry.weightKg}kg` : 'poids du corps'}
            {entry.reps !== null && ` × ${entry.reps} reps`}
            {entry.durationSec ? ` × ${formatDuration(entry.durationSec)}` : ''} × {entry.setsCount} série(s)
          </>
        ) : (
          describeCardio(entry)
        )}
      </div>
      <div className="series-entry-date">{date}</div>
      <div className="series-actions">
        <button onClick={() => setIsEditing(true)}>Modifier</button>
        <button onClick={handleDelete}>Supprimer</button>
      </div>
    </div>
  );
}

function SeriesEditForm({
  entry,
  onCancel,
  onSaved,
}: {
  entry: Series;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [exerciseName, setExerciseName] = useState(entry.exerciseName);

  const [equipmentType, setEquipmentType] = useState<EquipmentType>(
    entry.kind === 'strength' ? entry.equipmentType : 'machine'
  );
  const [weightKg, setWeightKg] = useState(
    entry.kind === 'strength' && entry.weightKg !== null ? String(entry.weightKg) : ''
  );
  const [reps, setReps] = useState(
    entry.kind === 'strength' && entry.reps !== null ? String(entry.reps) : ''
  );
  const [setsCount, setSetsCount] = useState(
    entry.kind === 'strength' ? String(entry.setsCount) : '1'
  );

  const [durationSec, setDurationSec] = useState(
    entry.kind === 'strength' ? String(entry.durationSec ?? '') : ''
  );

  const [distanceKm, setDistanceKm] = useState(
    entry.kind === 'cardio' && entry.distanceKm !== null ? String(entry.distanceKm) : ''
  );
  const [durationMin, setDurationMin] = useState(
    entry.kind === 'cardio' ? String(entry.durationMin ?? '') : ''
  );
  const circuit = entry.kind === 'cardio' ? entry.circuit : undefined;
  const [circuitDraft, setCircuitDraft] = useState(() => createCircuitDraft(circuit));

  function handleSave() {
    if (entry.kind === 'strength') {
      updateSeries(entry.id, {
        exerciseName,
        equipmentType,
        weightKg: weightKg === '' ? null : Number(weightKg),
        reps: reps === '' ? null : Number(reps),
        setsCount: Number(setsCount),
        durationSec: durationSec === '' ? null : Number(durationSec),
      });
    } else {
      updateSeries(entry.id, {
        exerciseName,
        distanceKm: distanceKm === '' ? null : Number(distanceKm),
        durationMin: durationMin === '' ? null : Number(durationMin),
        ...(circuit && { circuit: parseCircuitDraft(circuitDraft) ?? circuit }),
      });
    }

    onSaved();
  }

  return (
    <div className="series-edit-form">
      <input value={exerciseName} onChange={(e) => setExerciseName(e.target.value)} />

      {entry.kind === 'strength' ? (
        <>
          <select value={equipmentType} onChange={(e) => setEquipmentType(e.target.value as EquipmentType)}>
            <option value="machine">machine</option>
            <option value="poids_libre">poids_libre</option>
            <option value="poids_du_corps">poids_du_corps</option>
          </select>
          <input type="number" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} placeholder="poids (kg)" />
          <input type="number" value={reps} onChange={(e) => setReps(e.target.value)} placeholder="reps" />
          <input type="number" value={setsCount} onChange={(e) => setSetsCount(e.target.value)} placeholder="séries" />
          <input type="number" value={durationSec} onChange={(e) => setDurationSec(e.target.value)} placeholder="durée (s)" />
        </>
      ) : (
        <>
          {circuit ? (
            <CircuitFields draft={circuitDraft} onChange={setCircuitDraft} />
          ) : (
            <input type="number" value={distanceKm} onChange={(e) => setDistanceKm(e.target.value)} placeholder="distance (km)" />
          )}
          <input type="number" value={durationMin} onChange={(e) => setDurationMin(e.target.value)} placeholder="durée (min)" />
        </>
      )}

      <div className="series-actions">
        <button onClick={handleSave}>Enregistrer</button>
        <button onClick={onCancel}>Annuler</button>
      </div>
    </div>
  );
}