import { useState, type FormEvent } from 'react';
import {
  describeProgramExercise,
  type NewProgram,
  type Program,
  type ProgramExercise,
} from '../models/program';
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
 
  if (editing !== null) {
    return (
      <>
        <h2>{editing === 'new' ? 'Nouvel exercice' : "Modifier l'exercice"}</h2>
        <ProgramExerciseForm
          exercise={editing === 'new' ? null : exercises[editing]}
          onSave={handleExerciseSave}
          onCancel={() => setEditing(null)}
        />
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
 