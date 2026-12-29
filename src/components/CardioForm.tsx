import { useState, type FormEvent } from 'react';
import { CIRCUIT_NAME, createCircuitDraft, parseCircuitDraft } from '../models/circuit';
import type { CardioSeries, NewSeries } from '../models/series';
import { findLastCircuit } from '../stats/seriesStats';
import { addSeries, getAllSeries } from '../storage/seriesStorage';
import { getActiveSession } from '../storage/sessionStorage';
import { CardioExerciseSelect } from './CardioExerciseSelect';
import { CircuitFields } from './CircuitFields';

interface CardioFormProps {
  initialValues?: Pick<CardioSeries, 'exerciseName' | 'distanceKm' | 'durationMin' | 'circuit'>;
  onSeriesAdded: () => void;
}

export function CardioForm({ initialValues, onSeriesAdded }: CardioFormProps) {
  const [exerciseName, setExerciseName] = useState(initialValues?.exerciseName ?? '');
  const [distanceKm, setDistanceKm] = useState(String(initialValues?.distanceKm ?? ''));
  const [durationMin, setDurationMin] = useState(String(initialValues?.durationMin ?? ''));
  const [circuitDraft, setCircuitDraft] = useState(() =>
    createCircuitDraft(initialValues?.circuit ?? findLastCircuit(getAllSeries()))
  );
  const [error, setError] = useState<string | null>(null);

  const isCircuit = exerciseName === CIRCUIT_NAME;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const circuit = isCircuit ? parseCircuitDraft(circuitDraft) : null;
    if (isCircuit && circuit === null) {
      setError('Indique les répétitions et au moins un exercice.');
      return;
    }

    const newSeries: NewSeries = {
      kind: 'cardio',
      exerciseName,
      bodyPart: 'full_body',
      distanceKm: isCircuit || distanceKm === '' ? null : Number(distanceKm),
      durationMin: durationMin === '' ? null : Number(durationMin),
      ...(circuit && { circuit }),
      performedAt: new Date().toISOString(),
      sessionId: getActiveSession()?.id ?? null,
    };

    addSeries(newSeries);

    setExerciseName('');
    setDistanceKm('');
    setDurationMin('');
    setError(null);

    onSeriesAdded();
  }

  return (
    <form onSubmit={handleSubmit}>
      <CardioExerciseSelect
        exerciseName={exerciseName}
        onExerciseNameChange={setExerciseName}
      />

      {isCircuit ? (
        <CircuitFields draft={circuitDraft} onChange={setCircuitDraft} />
      ) : (
        <label>
          Distance en km (optionnel)
          <input
            type="number"
            step="any"
            value={distanceKm}
            onChange={(e) => setDistanceKm(e.target.value)}
          />
        </label>
      )}

      <label>
        Durée en minutes {isCircuit && '(optionnel)'}
        <input
          type="number"
          step="any"
          value={durationMin}
          onChange={(e) => setDurationMin(e.target.value)}
          required={!isCircuit}
        />
      </label>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit">Enregistrer</button>
    </form>
  );
}
