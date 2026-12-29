import { findMissing } from './findMissing';
import type { NewProgram, Program } from '../models/program';

const PROGRAM_STORAGE_KEY = 'de-la-fonte:programs';

export function getAllPrograms(): Program[] {
  const raw = localStorage.getItem(PROGRAM_STORAGE_KEY);
  if (!raw) return [];
  return JSON.parse(raw) as Program[];
}

export function addProgram(data: NewProgram): Program {
  const newProgram: Program = {
    ...data,
    id: crypto.randomUUID(),
  };

  const all = getAllPrograms();
  all.push(newProgram);
  localStorage.setItem(PROGRAM_STORAGE_KEY, JSON.stringify(all));

  return newProgram;
}

export function updateProgram(id: string, data: NewProgram): Program {
  const all = getAllPrograms();
  const index = all.findIndex((p) => p.id === id);

  if (index === -1) {
    throw new Error(`Program with id ${id} not found`);
  }

  const updated: Program = { ...data, id };
  all[index] = updated;
  localStorage.setItem(PROGRAM_STORAGE_KEY, JSON.stringify(all));

  return updated;
}

export function deleteProgram(id: string): void {
  const filtered = getAllPrograms().filter((p) => p.id !== id);
  localStorage.setItem(PROGRAM_STORAGE_KEY, JSON.stringify(filtered));
}

// Pour l'import d'une sauvegarde. Renvoie le nombre d'éléments ajoutés.
export function addMissingPrograms(items: Program[]): number {
  const all = getAllPrograms();
  const missing = findMissing(all, items);
  localStorage.setItem(PROGRAM_STORAGE_KEY, JSON.stringify([...all, ...missing]));

  return missing.length;
}
