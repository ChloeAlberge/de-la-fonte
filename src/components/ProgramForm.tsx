import { useState, type FormEvent } from 'react';
import {
  describeProgramExercise,
  type NewProgram,
  type Program,
  type ProgramExercise,
} from '../models/program';
import { ProgramCardioForm } from './ProgramCardioForm';
import { ProgramExerciseForm } from './ProgramExerciseForm';
 
interface ProgramFormProps {
  program: Program | null;
  onSave: (data: NewProgram) => void;
}
 
export function ProgramForm({ program, onSave }: ProgramFormProps) {
  const [name, setName] = useState(program?.name ?? '');
  const [exercises, setExercises] = useState<ProgramExercise[]>(program?.exercises ?? []);
  // null : liste affichée, 'new' : ajout, nombre : position de l'exercice modifié
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const [newKind, setNewKind] = useState<'strength' | 'cardio'>('strength');
  const [error, setError] = useState<string | null>(null);
 
  function handleExerciseSave(exercise: ProgramExercise) {
    if (editing === 'new') {
      setExercises([...exercises, exercise]);
    } else {
      setExercises(exercises.map((e, index) => (index === editing ? exercise : e)));
    }
    setEditing(null);
    setError(null);
  }
 
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
 
    if (name.trim() === '') {
      setError('Donne un nom au programme.');
      return;
    }
    if (exercises.length === 0) {
      setError('Ajoute au moins un exercice.');
      return;
    }
 
    onSave({ name: name.trim(), exercises });
  }
 
  function moveUp(index: number) {
    const reordered = [...exercises];
    [reordered[index - 1], reordered[index]] = [reordered[index], reordered[index - 1]];
    setExercises(reordered);
  }

  if (editing !== null) {
    const edited = editing === 'new' ? null : exercises[editing];
    const kind = edited ? (edited.kind ?? 'strength') : newKind;

    return (
      <>
        <h2>{editing === 'new' ? 'Nouvel exercice' : "Modifier l'exercice"}</h2>
        {edited === null && (
          <div className="exercise-filter-buttons">
            <button
              type="button"
              aria-pressed={kind === 'strength'}
              onClick={() => setNewKind('strength')}
            >
              Musculation
            </button>
            <button
              type="button"
              aria-pressed={kind === 'cardio'}
              onClick={() => setNewKind('cardio')}
            >
              Cardio
            </button>
          </div>
        )}
        {kind === 'cardio' ? (
          <ProgramCardioForm
            exercise={edited?.kind === 'cardio' ? edited : null}
            onSave={handleExerciseSave}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <ProgramExerciseForm
            exercise={edited?.kind === 'cardio' ? null : edited}
            onSave={handleExerciseSave}
            onCancel={() => setEditing(null)}
          />
        )}
      </>
    );
  }
 
  return (
    <>
      <h2>{program ? 'Modifier le programme' : 'Nouveau programme'}</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Nom du programme
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Séance dos"
            required
          />
        </label>
 
        {exercises.length > 0 && (
          <ul className="series-list">
            {exercises.map((exercise, index) => (
              <li key={index}>
                <div className="series-entry-name">{exercise.exerciseName}</div>
                <div className="series-entry-data">{describeProgramExercise(exercise)}</div>
                <div className="series-actions">
                  <button type="button" onClick={() => setEditing(index)}>
                    Modifier
                  </button>
                  <button
                    type="button"
                    onClick={() => setExercises(exercises.filter((_, i) => i !== index))}
                  >
                    Retirer
                  </button>
                  {index > 0 && (
                    <button type="button" onClick={() => moveUp(index)}>
                      Monter
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
 
        <button type="button" onClick={() => setEditing('new')}>
          + Ajouter un exercice
        </button>
 
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
 
        <button type="submit">Enregistrer le programme</button>
      </form>
    </>
  );
}
 