import { useState, type FormEvent } from 'react';
import { CIRCUIT_NAME, createCircuitDraft, parseCircuitDraft } from '../models/circuit';
import type { ProgramCardioExercise } from '../models/program';
import { CardioExerciseSelect } from './CardioExerciseSelect';
import { CircuitFields } from './CircuitFields';

interface ProgramCardioFormProps {
  exercise: ProgramCardioExercise | null;
  onSave: (exercise: ProgramCardioExercise) => void;
  onCancel: () => void;
}

export function ProgramCardioForm({ exercise, onSave, onCancel }: ProgramCardioFormProps) {
  const [exerciseName, setExerciseName] = useState(exercise?.exerciseName ?? '');
  const [durationMin, setDurationMin] = useState(String(exercise?.durationMin ?? ''));
  const [distanceKm, setDistanceKm] = useState(String(exercise?.distanceKm ?? ''));
  const [circuitDraft, setCircuitDraft] = useState(() => createCircuitDraft(exercise?.circuit));
  const [error, setError] = useState<string | null>(null);

  const isCircuit = exerciseName === CIRCUIT_NAME;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const circuit = isCircuit ? parseCircuitDraft(circuitDraft) : null;
    if (isCircuit && circuit === null) {
      setError('Indique les répétitions et au moins un exercice.');
      return;
    }

    onSave({
      kind: 'cardio',
      exerciseName: exerciseName.trim(),
      durationMin: isCircuit || durationMin === '' ? null : Number(durationMin),
      distanceKm: isCircuit || distanceKm === '' ? null : Number(distanceKm),
      ...(circuit && { circuit }),
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <CardioExerciseSelect exerciseName={exerciseName} onExerciseNameChange={setExerciseName} />

      {isCircuit ? (
        <CircuitFields draft={circuitDraft} onChange={setCircuitDraft} />
      ) : (
        <>
          <label>
            Durée en minutes (optionnel)
            <input
              type="number"
              step="any"
              value={durationMin}
              onChange={(e) => setDurationMin(e.target.value)}
            />
          </label>
          <label>
            Distance en km (optionnel)
            <input
              type="number"
              step="any"
              value={distanceKm}
              onChange={(e) => setDistanceKm(e.target.value)}
            />
          </label>
        </>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit">Valider l'exercice</button>
      <button type="button" onClick={onCancel}>
        Annuler
      </button>
    </form>
  );
}
