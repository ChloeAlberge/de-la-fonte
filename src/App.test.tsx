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
    window.location.hash = '';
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

  it('enregistre un circuit et rappelle le temps à battre au lancement suivant', async () => {
    const user = userEvent.setup();
    addProgram({
      name: 'Mardi',
      exercises: [
        {
          kind: 'cardio',
          exerciseName: 'Circuit',
          durationMin: null,
          distanceKm: null,
          circuit: { reps: [21, 15, 9, 5], exercises: ['Sit up', 'Russian Twist'] },
        },
      ],
    });
    render(<App />);

    await user.click(screen.getByText('Lancer'));
    await user.click(screen.getByText('Saisir'));
    await user.type(screen.getByLabelText(/durée en minutes/i), '12.5');
    await user.click(screen.getByText('Enregistrer'));

    expect(screen.getByText('1 / 1 exercices faits')).toBeInTheDocument();
    expect(getAllSeries()[0]).toMatchObject({
      kind: 'cardio',
      durationMin: 12.5,
      circuit: { reps: [21, 15, 9, 5], exercises: ['Sit up', 'Russian Twist'] },
      sessionId: getAllSessions()[0].id,
    });

    await user.click(screen.getByText('Terminer la séance'));
    await user.click(screen.getByText('Lancer'));
    expect(
      screen.getByText('Dernière fois : 21-15-9-5, 12.5 min, Sit up, Russian Twist')
    ).toBeInTheDocument();
  });

  it('reprend le dernier circuit dans une saisie libre, durée facultative', async () => {
    const user = userEvent.setup();
    addSeries({
      kind: 'cardio',
      exerciseName: 'Circuit',
      bodyPart: 'full_body',
      distanceKm: null,
      durationMin: 12,
      circuit: { reps: [10, 8], exercises: ['Burpees'] },
      performedAt: '2026-12-01T10:00:00.000Z',
      sessionId: null,
    });
    render(<App />);

    await user.click(screen.getByText('+ Ajouter un exercice'));
    await user.click(screen.getByText('Cardio'));
    await user.selectOptions(screen.getByLabelText('Exercice'), 'Circuit');
    await user.click(screen.getByText('Enregistrer'));

    expect(getAllSeries()[1]).toMatchObject({
      durationMin: null,
      circuit: { reps: [10, 8], exercises: ['Burpees'] },
    });
  });

  it('démarre toujours une séance libre sans programme', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByText('Démarrer une séance'));

    expect(screen.getByText(/séance en cours depuis/i)).toBeInTheDocument();
    expect(getAllSessions()[0].programId).toBeUndefined();
  });
});

describe('Navigation', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '';
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('ouvre la page Séance, puis affiche les autres à la demande', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText('Démarrer une séance')).toBeVisible();
    expect(screen.queryByText('Statistiques globales')).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Profil' }));

    expect(await screen.findByText('Statistiques globales')).toBeVisible();
    expect(screen.getByText('Démarrer une séance')).not.toBeVisible();
    expect(screen.getByRole('link', { name: 'Profil' })).toHaveAttribute('aria-current', 'page');
  });

  it('garde le chrono visible et utilisable depuis l’historique', async () => {
    const user = userEvent.setup();
    addBackProgram();
    render(<App />);

    await user.click(screen.getByText('Lancer'));
    await user.click(screen.getByText('Chrono'));
    await user.click(screen.getByRole('link', { name: 'Historique' }));
    await screen.findByText('Séances');

    expect(screen.getByRole('timer')).toBeVisible();
    for (let phase = 0; phase < 4; phase++) await user.click(screen.getByText('Passer'));
    await user.click(screen.getByText('Saisir ma performance'));

    expect(screen.getByLabelText(/durée d'une série/i)).toBeVisible();
  });
});

describe('Historique', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '#historique';
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function addRow(performedAt: string, weightKg: number) {
    addSeries({
      kind: 'strength',
      exerciseName: 'Seated Cable Row',
      bodyPart: 'haut_du_corps',
      equipmentType: 'machine',
      weightKg,
      reps: 12,
      setsCount: 3,
      performedAt,
      sessionId: null,
    });
  }

  it('affiche les saisies sans filtre, avec l’écart et la correction dans le détail', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    addRow('2026-12-01T10:00:00.000Z', 35);
    addRow('2026-12-08T10:00:00.000Z', 40);
    render(<App />);

    const [latest] = screen.getAllByRole('button', { name: /hors séance/i });
    await user.click(latest);
    expect(screen.getByText('40kg × 12 reps × 3 série(s)')).toBeInTheDocument();
    expect(screen.getByText('+5kg')).toBeInTheDocument();

    await user.click(screen.getByText('Corriger une saisie'));
    await user.click(screen.getByText('Supprimer'));

    expect(getAllSeries()).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: /hors séance/i })).toHaveLength(1);
  });

  it('limite la liste à 5 puis en montre plus', async () => {
    const user = userEvent.setup();
    for (let day = 1; day <= 7; day++) addRow(`2026-12-0${day}T10:00:00.000Z`, 30);
    render(<App />);

    expect(screen.getAllByRole('button', { name: /hors séance/i })).toHaveLength(5);
    await user.click(screen.getByText('Voir plus'));
    expect(screen.getAllByRole('button', { name: /hors séance/i })).toHaveLength(7);
    expect(screen.queryByText('Voir plus')).not.toBeInTheDocument();
  });
});
