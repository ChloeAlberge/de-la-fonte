import { describe, it, expect, beforeEach } from 'vitest';
import type { NewProgram } from '../models/program';
import { getAllPrograms, addProgram, updateProgram, deleteProgram } from './programStorage';

const backProgram: NewProgram = {
  name: 'Séance dos',
  exercises: [
    {
      exerciseName: 'Seated Cable Row',
      bodyPart: 'haut_du_corps',
      equipmentType: 'machine',
      targetSets: 3,
      targetReps: 12,
      workSeconds: null,
      restSeconds: null,
      machineSettings: 'siège 4',
    },
    {
      exerciseName: 'Back Extension',
      bodyPart: 'haut_du_corps',
      equipmentType: 'poids_du_corps',
      targetSets: 3,
      targetReps: null,
      workSeconds: 60,
      restSeconds: 60,
      machineSettings: '',
    },
  ],
};

describe('programStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renvoie un tableau vide au départ', () => {
    expect(getAllPrograms()).toEqual([]);
  });

  it('enregistre un programme avec des exercices en répétitions et en temps', () => {
    const program = addProgram(backProgram);

    expect(program.id).toBeTruthy();
    expect(getAllPrograms()).toEqual([{ ...backProgram, id: program.id }]);
  });

  it('modifie un programme sans toucher aux autres', () => {
    const first = addProgram(backProgram);
    const second = addProgram({ name: 'Séance jambes', exercises: [] });

    updateProgram(first.id, { ...backProgram, name: 'Séance dos lourde' });

    expect(getAllPrograms()).toEqual([
      { ...backProgram, name: 'Séance dos lourde', id: first.id },
      second,
    ]);
  });

  it('lève une erreur si on modifie un id inexistant', () => {
    expect(() => updateProgram('id-inexistant', backProgram)).toThrow();
  });

  it('supprime uniquement le programme demandé', () => {
    const first = addProgram(backProgram);
    const second = addProgram({ name: 'Séance jambes', exercises: [] });

    deleteProgram(first.id);

    expect(getAllPrograms()).toEqual([second]);
  });
});