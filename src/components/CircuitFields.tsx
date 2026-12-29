import { addPendingExercise, type CircuitDraft } from '../models/circuit';
import { EXERCISE_CATALOG } from '../models/exercise';

interface CircuitFieldsProps {
  draft: CircuitDraft;
  onChange: (draft: CircuitDraft) => void;
}

export function CircuitFields({ draft, onChange }: CircuitFieldsProps) {
  return (
    <>
      <label>
        Répétitions par tour
        <input
          type="text"
          value={draft.reps}
          onChange={(e) => onChange({ ...draft, reps: e.target.value })}
          placeholder="21-15-9-5"
          required
        />
      </label>

      {draft.exercises.length > 0 && (
        <ul className="circuit-exercises">
          {draft.exercises.map((name, index) => (
            <li key={index}>
              <span>{name}</span>
              <button
                type="button"
                aria-label={`Retirer ${name}`}
                onClick={() =>
                  onChange({ ...draft, exercises: draft.exercises.filter((_, i) => i !== index) })
                }
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <label>
        Exercice du circuit
        <input
          type="text"
          list="circuit-catalog"
          value={draft.pending}
          onChange={(e) => onChange({ ...draft, pending: e.target.value })}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            onChange(addPendingExercise(draft));
          }}
          placeholder="Sit up"
        />
      </label>
      <datalist id="circuit-catalog">
        {EXERCISE_CATALOG.map((entry) => (
          <option key={entry.name} value={entry.name} />
        ))}
      </datalist>
      <button type="button" onClick={() => onChange(addPendingExercise(draft))}>
        + Ajouter au circuit
      </button>
    </>
  );
}
