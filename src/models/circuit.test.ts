import { describe, it, expect } from 'vitest';
import { createCircuitDraft, parseCircuitDraft } from './circuit';

describe('circuit', () => {
  it('propose 21-15-9-5 par défaut', () => {
    expect(createCircuitDraft().reps).toBe('21-15-9-5');
  });

  it('accepte tirets ou espaces entre les répétitions', () => {
    const draft = { reps: '10 8-6', exercises: ['Crunch'], pending: '' };

    expect(parseCircuitDraft(draft)?.reps).toEqual([10, 8, 6]);
  });

  it('garde l’exercice tapé mais pas encore ajouté', () => {
    const draft = { reps: '21-15', exercises: ['Crunch'], pending: ' Sit up ' };

    expect(parseCircuitDraft(draft)?.exercises).toEqual(['Crunch', 'Sit up']);
  });

  it('refuse un circuit sans répétitions ou sans exercice', () => {
    expect(parseCircuitDraft({ reps: '', exercises: ['Crunch'], pending: '' })).toBeNull();
    expect(parseCircuitDraft({ reps: '21-15', exercises: [], pending: '' })).toBeNull();
  });
});
