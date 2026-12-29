import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { addProgram, deleteProgram } from './storage/programStorage';
import { addSeries, getAllSeries } from './storage/seriesStorage';
import { getAllSessions } from './storage/sessionStorage';

function addBackProgram() {
  return addProgram({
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
        exerciseName: 'Plank',
        bodyPart: 'haut_du_corps',
        equipmentType: 'poids_du_corps',
        targetSets: 2,
        targetReps: null,
        workSeconds: 60,
        restSeconds: 60,
        machineSettings: '',
      },
    ],
  });
}

describe('Lancement d’un programme', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('préremplit le poids avec la dernière performance et enregistre dans la séance', async () => {
    const user = userEvent.setup();
    addBackProgram();
    addSeries({
      kind: 'strength',
      exerciseName: 'Seated Cable Row',
      bodyPart: 'haut_du_corps',
      equipmentType: 'machine',
      weightKg: 35,
      reps: 10,
      setsCount: 3,
      performedAt: '2026-12-01T10:00:00.000Z',
      sessionId: null,
    });
    render(<App />);

    await user.click(screen.getByText('Lancer'));
    expect(screen.getByText('0 / 2 exercices faits')).toBeInTheDocument();

    await user.click(screen.getAllByText('Saisir')[0]);
    const weight = screen.getByLabelText(/poids \(kg\)/i);
    expect(weight).toHaveValue(35);
    expect(screen.getByLabelText('Répétitions')).toHaveValue(12);

    await user.clear(weight);
    await user.type(weight, '37.5');
    await user.click(screen.getByText('Enregistrer'));

    expect(screen.getByText('1 / 2 exercices faits')).toBeInTheDocument();
    expect(getAllSeries()[1]).toMatchObject({
      weightKg: 37.5,
      sessionId: getAllSessions()[0].id,
    });
  });

  it('enregistre la durée d’un exercice en temps', async () => {
    const user = userEvent.setup();
    addBackProgram();
    render(<App />);

    await user.click(screen.getByText('Lancer'));
    await user.click(screen.getAllByText('Saisir')[1]);
    await user.click(screen.getByText('Enregistrer'));

    expect(getAllSeries()[0]).toMatchObject({ exerciseName: 'Plank', durationSec: 60, reps: null });
  });

  it('peut être relancé en gardant une séance distincte à chaque fois', async () => {
    const user = userEvent.setup();
    const program = addBackProgram();
    render(<App />);

    await user.click(screen.getByText('Lancer'));
    await user.click(screen.getAllByText('Saisir')[1]);
    await user.click(screen.getByText('Enregistrer'));
    expect(screen.queryByText('Lancer')).not.toBeInTheDocument();
    await user.click(screen.getByText('Terminer la séance'));

    await user.click(screen.getByText('Lancer'));
    expect(screen.getByText('0 / 2 exercices faits')).toBeInTheDocument();
    await user.click(screen.getByText('Terminer la séance'));

    deleteProgram(program.id);
    const sessions = getAllSessions();
    expect(sessions).toHaveLength(2);
    expect(sessions.map((s) => s.programName)).toEqual(['Séance dos', 'Séance dos']);
    expect(getAllSeries()[0].sessionId).toBe(sessions[0].id);
  });

  it('démarre toujours une séance libre sans programme', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByText('Démarrer une séance'));

    expect(screen.getByText(/séance en cours depuis/i)).toBeInTheDocument();
    expect(getAllSessions()[0].programId).toBeUndefined();
  });
});
