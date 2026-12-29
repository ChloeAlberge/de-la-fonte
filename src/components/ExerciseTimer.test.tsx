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

  it('enchaîne les phases avec un signal à chaque changement', () => {
    const onLog = vi.fn();
    render(<ExerciseTimer exercise={plank} onLog={onLog} onClose={() => {}} />);
    expect(screen.getByText('Prépare-toi')).toBeInTheDocument();
    expect(playSignal).not.toHaveBeenCalled();

    advance(5);
    expect(screen.getByText('Effort')).toBeInTheDocument();
    expect(screen.getByRole('timer')).toHaveTextContent('1:00');
    expect(playSignal).toHaveBeenLastCalledWith(false);

    advance(60);
    expect(screen.getByText('Repos')).toBeInTheDocument();

    advance(30);
    advance(60);
    expect(screen.getByText('Terminé')).toBeInTheDocument();
    expect(playSignal).toHaveBeenCalledTimes(4);
    expect(playSignal).toHaveBeenLastCalledWith(true);

    fireEvent.click(screen.getByText('Saisir ma performance'));
    expect(onLog).toHaveBeenCalledOnce();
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
