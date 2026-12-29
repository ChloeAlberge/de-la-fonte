import { describe, it, expect } from 'vitest';
import type { ProgramStrengthExercise } from './program';
import { buildTimerPhases, formatCountdown, getTimerPosition } from './timer';

const plank: ProgramStrengthExercise = {
  exerciseName: 'Plank',
  bodyPart: 'haut_du_corps',
  equipmentType: 'poids_du_corps',
  targetSets: 2,
  targetReps: null,
  workSeconds: 60,
  restSeconds: 30,
  machineSettings: '',
};

describe('buildTimerPhases', () => {
  it('alterne effort et repos, sans repos après la dernière série', () => {
    expect(buildTimerPhases(plank).map((p) => p.kind)).toEqual(['prep', 'work', 'rest', 'work']);
  });

  it('ne lance que le repos pour un exercice en répétitions', () => {
    expect(buildTimerPhases({ ...plank, targetReps: 12, workSeconds: null })).toEqual([
      { kind: 'rest', seconds: 30, set: 1 },
    ]);
  });

  it('fait une série à la fois sans repos défini', () => {
    expect(buildTimerPhases({ ...plank, restSeconds: null }).map((p) => p.kind)).toEqual([
      'prep',
      'work',
    ]);
  });

  it('est vide sans effort ni repos', () => {
    expect(buildTimerPhases({ ...plank, workSeconds: null, restSeconds: null })).toEqual([]);
  });
});

describe('getTimerPosition', () => {
  const phases = buildTimerPhases(plank);

  it('donne la phase et le temps restant', () => {
    expect(getTimerPosition(phases, 0)).toMatchObject({ index: 0, remainingSeconds: 5 });
    expect(getTimerPosition(phases, 5000)).toMatchObject({ index: 1, remainingSeconds: 60 });
  });

  it('retombe sur la bonne phase après une longue mise en veille', () => {
    expect(getTimerPosition(phases, 70_000)).toMatchObject({ index: 2, remainingSeconds: 25 });
  });

  it('renvoie null une fois terminé', () => {
    expect(getTimerPosition(phases, 155_000)).toBeNull();
  });
});

describe('formatCountdown', () => {
  it('affiche minutes et secondes', () => {
    expect(formatCountdown(90)).toBe('1:30');
    expect(formatCountdown(5)).toBe('0:05');
  });
});
