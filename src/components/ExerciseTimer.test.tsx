import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ExerciseTimer } from './ExerciseTimer';
import { playSignal } from '../device/signal';
import type { ProgramStrengthExercise } from '../models/program';

vi.mock('../device/signal');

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

function advance(seconds: number) {
  act(() => {
    vi.advanceTimersByTime(seconds * 1000);
  });
}

describe('ExerciseTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(playSignal).mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('enchaîne les phases avec un son propre à chacune', () => {
    const onLog = vi.fn();
    render(<ExerciseTimer exercise={plank} onLog={onLog} onClose={() => {}} />);
    expect(screen.getByText('Prépare-toi')).toBeInTheDocument();
    expect(playSignal).not.toHaveBeenCalled();

    advance(5);
    expect(screen.getByText('Effort')).toBeInTheDocument();
    expect(screen.getByRole('timer')).toHaveTextContent('1:00');
    expect(playSignal).toHaveBeenLastCalledWith('work');

    advance(60);
    expect(screen.getByText('Repos')).toBeInTheDocument();
    expect(playSignal).toHaveBeenLastCalledWith('rest');

    advance(30);
    advance(60);
    expect(screen.getByText('Terminé')).toBeInTheDocument();
    expect(playSignal).toHaveBeenLastCalledWith('finished');

    fireEvent.click(screen.getByText('Saisir ma performance'));
    expect(onLog).toHaveBeenCalledOnce();
  });

  it('décompte 3, 2, 1 avant le changement de phase', () => {
    render(<ExerciseTimer exercise={plank} onLog={() => {}} onClose={() => {}} />);

    for (let second = 0; second < 5; second++) advance(1);

    expect(vi.mocked(playSignal).mock.calls.flat()).toEqual([
      'countdown',
      'countdown',
      'countdown',
      'work',
    ]);
  });

  it('annonce la reprise de l’effort à la fin d’un repos seul', () => {
    const squat = { ...plank, targetReps: 12, workSeconds: null };
    render(<ExerciseTimer exercise={squat} onLog={() => {}} onClose={() => {}} />);

    advance(30);

    expect(screen.getByText('Repos terminé')).toBeInTheDocument();
    expect(playSignal).toHaveBeenLastCalledWith('work');
  });

  it('se met en pause et reprend au même point', () => {
    render(<ExerciseTimer exercise={plank} onLog={() => {}} onClose={() => {}} />);

    advance(15);
    fireEvent.click(screen.getByText('Pause'));
    advance(120);
    expect(screen.getByRole('timer')).toHaveTextContent('0:50');

    fireEvent.click(screen.getByText('Reprendre'));
    advance(10);
    expect(screen.getByRole('timer')).toHaveTextContent('0:40');
  });

  it('passe à la phase suivante', () => {
    render(<ExerciseTimer exercise={plank} onLog={() => {}} onClose={() => {}} />);

    fireEvent.click(screen.getByText('Passer'));

    expect(screen.getByText('Effort')).toBeInTheDocument();
    expect(screen.getByRole('timer')).toHaveTextContent('1:00');
  });
});
