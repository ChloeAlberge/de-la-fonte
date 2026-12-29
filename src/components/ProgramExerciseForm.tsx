import { useState, type FormEvent } from 'react';
import type { BodyPart } from '../models/exercise';
import type { ProgramStrengthExercise } from '../models/program';
import type { EquipmentType } from '../models/series';
import { ExerciseSelect } from './ExerciseSelect';
 
interface ProgramExerciseFormProps {
  exercise: ProgramStrengthExercise | null;
  onSave: (exercise: ProgramStrengthExercise) => void;
  onCancel: () => void;
}
 
const EQUIPMENT_OPTIONS: { label: string; value: EquipmentType }[] = [
  { label: 'Machine', value: 'machine' },
  { label: 'Poids libre', value: 'poids_libre' },
  { label: 'Poids du corps', value: 'poids_du_corps' },
];
 
function toText(value: number | null | undefined): string {
  return value === null || value === undefined ? '' : String(value);
}
 
function toNumber(value: string): number | null {
  return value === '' ? null : Number(value);
}
 
export function ProgramExerciseForm({ exercise, onSave, onCancel }: ProgramExerciseFormProps) {
  const [exerciseName, setExerciseName] = useState(exercise?.exerciseName ?? '');
  const [bodyPart, setBodyPart] = useState<BodyPart | ''>(exercise?.bodyPart ?? '');
  const [equipmentType, setEquipmentType] = useState<EquipmentType>(
    exercise?.equipmentType ?? 'machine'
  );
  const [mode, setMode] = useState<'reps' | 'time'>(
    exercise && exercise.workSeconds !== null ? 'time' : 'reps'
  );
  const [targetSets, setTargetSets] = useState(String(exercise?.targetSets ?? 3));
  const [targetReps, setTargetReps] = useState(toText(exercise?.targetReps));
  const [workSeconds, setWorkSeconds] = useState(toText(exercise?.workSeconds));
  const [restSeconds, setRestSeconds] = useState(toText(exercise?.restSeconds));
  const [machineSettings, setMachineSettings] = useState(exercise?.machineSettings ?? '');
  const [error, setError] = useState<string | null>(null);
 
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
 
    if (exerciseName.trim() === '' || bodyPart === '') {
      setError('Choisis un exercice et une partie du corps.');
      return;
    }
 
    onSave({
      kind: 'strength',
      exerciseName: exerciseName.trim(),
      bodyPart,
      equipmentType,
      targetSets: Number(targetSets),
      targetReps: mode === 'reps' ? toNumber(targetReps) : null,
      workSeconds: mode === 'time' ? toNumber(workSeconds) : null,
      restSeconds: toNumber(restSeconds),
      machineSettings: machineSettings.trim(),
    });
  }
 
  return (
    <form onSubmit={handleSubmit}>
      <ExerciseSelect
        exerciseName={exerciseName}
        onExerciseNameChange={setExerciseName}
        bodyPart={bodyPart}
        onBodyPartChange={setBodyPart}
      />
 
      <fieldset>
        <legend>Type d'équipement</legend>
        {EQUIPMENT_OPTIONS.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              name="programEquipmentType"
              value={option.value}
              checked={equipmentType === option.value}
              onChange={() => setEquipmentType(option.value)}
            />
            {option.label}
          </label>
        ))}
      </fieldset>
 
      <label>
        Nombre de séries
        <input
          type="number"
          min="1"
          value={targetSets}
          onChange={(e) => setTargetSets(e.target.value)}
          required
        />
      </label>
 
      <div className="exercise-filter-buttons">
        <button type="button" aria-pressed={mode === 'reps'} onClick={() => setMode('reps')}>
          En répétitions
        </button>
        <button type="button" aria-pressed={mode === 'time'} onClick={() => setMode('time')}>
          En temps
        </button>
      </div>
 
      {mode === 'reps' ? (
        <label>
          Répétitions (optionnel)
          <input
            type="number"
            min="1"
            value={targetReps}
            onChange={(e) => setTargetReps(e.target.value)}
          />
        </label>
      ) : (
        <label>
          Effort en secondes (optionnel)
          <input
            type="number"
            min="1"
            value={workSeconds}
            onChange={(e) => setWorkSeconds(e.target.value)}
          />
        </label>
      )}
 
      <label>
        Repos en secondes (optionnel)
        <input
          type="number"
          min="1"
          value={restSeconds}
          onChange={(e) => setRestSeconds(e.target.value)}
        />
      </label>
 
      <label>
        Réglages machine (optionnel)
        <input
          type="text"
          value={machineSettings}
          onChange={(e) => setMachineSettings(e.target.value)}
          placeholder="siège 4, dossier 2"
        />
      </label>
 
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
 