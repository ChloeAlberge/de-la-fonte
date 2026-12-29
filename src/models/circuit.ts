export interface Circuit {
  // Répétitions à chaque tour, ex : [21, 15, 9, 5]
  reps: number[];
  exercises: string[];
}

// Saisie en cours : `pending` est l'exercice tapé mais pas encore ajouté à la liste
export interface CircuitDraft {
  reps: string;
  exercises: string[];
  pending: string;
}

export const CIRCUIT_NAME = 'Circuit';

const DEFAULT_REPS = [21, 15, 9, 5];

export function formatCircuitReps(reps: number[]): string {
  return reps.join('-');
}

export function createCircuitDraft(circuit?: Circuit | null): CircuitDraft {
  return {
    reps: formatCircuitReps(circuit?.reps ?? DEFAULT_REPS),
    exercises: circuit?.exercises ?? [],
    pending: '',
  };
}

export function addPendingExercise(draft: CircuitDraft): CircuitDraft {
  const name = draft.pending.trim();
  if (name === '') return draft;
  return { ...draft, exercises: [...draft.exercises, name], pending: '' };
}

// Renvoie null si les répétitions ou les exercices manquent.
export function parseCircuitDraft(draft: CircuitDraft): Circuit | null {
  const reps = (draft.reps.match(/\d+/g) ?? []).map(Number).filter((n) => n > 0);
  const { exercises } = addPendingExercise(draft);

  return reps.length === 0 || exercises.length === 0 ? null : { reps, exercises };
}

export function isSameCircuit(a?: Circuit, b?: Circuit): boolean {
  return JSON.stringify([a?.reps, a?.exercises]) === JSON.stringify([b?.reps, b?.exercises]);
}
