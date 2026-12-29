import { useState } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProgramSection } from './ProgramSection';
import { addProgram, getAllPrograms } from '../storage/programStorage';
import type { ProgramExercise } from '../models/program';

const cableRow: ProgramExercise = {
  kind: 'strength',
  exerciseName: 'Seated Cable Row',
  bodyPart: 'haut_du_corps',
  equipmentType: 'machine',
  targetSets: 3,
  targetReps: 12,
  workSeconds: null,
  restSeconds: 90,
  machineSettings: 'siège 4',
};

function ProgramSectionWithState() {
  const [programs, setPrograms] = useState(() => getAllPrograms());

  return (
    <ProgramSection
      programs={programs}
      onProgramsChanged={() => setPrograms(getAllPrograms())}
      canLaunch
      onLaunch={() => {}}
    />
  );
}

describe('ProgramSection', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('crée un programme avec un exercice en temps', async () => {
    const user = userEvent.setup();
    render(<ProgramSectionWithState />);

    await user.click(screen.getByText('+ Créer un programme'));
    await user.type(screen.getByLabelText('Nom du programme'), 'Séance gainage');
    await user.click(screen.getByText('+ Ajouter un exercice'));
    await user.selectOptions(screen.getByLabelText('Exercice'), 'Plank');
    await user.click(screen.getByText('En temps'));
    await user.type(screen.getByLabelText(/effort en secondes/i), '60');
    await user.type(screen.getByLabelText(/repos en secondes/i), '60');
    await user.click(screen.getByText("Valider l'exercice"));

    expect(screen.getByText('3 séries × 1 min, repos 1 min')).toBeInTheDocument();

    await user.click(screen.getByText('Enregistrer le programme'));

    expect(screen.getByText('Séance gainage')).toBeInTheDocument();
    expect(getAllPrograms()[0].exercises[0]).toMatchObject({
      exerciseName: 'Plank',
      targetReps: null,
      workSeconds: 60,
      restSeconds: 60,
    });
  });

  it('accepte un exercice sans répétitions ni temps', async () => {
    const user = userEvent.setup();
    render(<ProgramSectionWithState />);

    await user.click(screen.getByText('+ Créer un programme'));
    await user.type(screen.getByLabelText('Nom du programme'), 'Séance libre');
    await user.click(screen.getByText('+ Ajouter un exercice'));
    await user.selectOptions(screen.getByLabelText('Exercice'), 'LegPress');
    await user.click(screen.getByText("Valider l'exercice"));
    await user.click(screen.getByText('Enregistrer le programme'));

    expect(getAllPrograms()[0].exercises[0]).toMatchObject({
      targetReps: null,
      workSeconds: null,
      restSeconds: null,
    });
  });

  it('refuse un programme sans exercice', async () => {
    const user = userEvent.setup();
    render(<ProgramSectionWithState />);

    await user.click(screen.getByText('+ Créer un programme'));
    await user.type(screen.getByLabelText('Nom du programme'), 'Séance vide');
    await user.click(screen.getByText('Enregistrer le programme'));

    expect(screen.getByRole('alert')).toHaveTextContent('Ajoute au moins un exercice.');
    expect(getAllPrograms()).toEqual([]);
  });

  it('modifie un exercice personnalisé en gardant son nom', async () => {
    const user = userEvent.setup();
    addProgram({
      name: 'Séance dos',
      exercises: [{ ...cableRow, exerciseName: 'Tirage maison' }],
    });
    render(<ProgramSectionWithState />);

    await user.click(screen.getByText('Modifier'));
    await user.click(screen.getAllByText('Modifier')[1]);

    expect(screen.getByLabelText("Nom de l'exercice")).toHaveValue('Tirage maison');

    const reps = screen.getByLabelText(/répétitions/i);
    await user.clear(reps);
    await user.type(reps, '10');
    await user.click(screen.getByText("Valider l'exercice"));
    await user.click(screen.getByText('Enregistrer le programme'));

    expect(getAllPrograms()[0].exercises).toEqual([
      { ...cableRow, exerciseName: 'Tirage maison', targetReps: 10 },
    ]);
  });

  it('ajoute du cardio et un circuit, puis change l’ordre', async () => {
    const user = userEvent.setup();
    render(<ProgramSectionWithState />);

    await user.click(screen.getByText('+ Créer un programme'));
    await user.type(screen.getByLabelText('Nom du programme'), 'Mardi');

    await user.click(screen.getByText('+ Ajouter un exercice'));
    await user.click(screen.getByText('Cardio'));
    await user.selectOptions(screen.getByLabelText('Exercice'), 'Circuit');
    await user.type(screen.getByLabelText('Exercice du circuit'), 'Sit up{Enter}');
    await user.type(screen.getByLabelText('Exercice du circuit'), 'Russian Twist');
    await user.click(screen.getByText("Valider l'exercice"));
    expect(screen.getByText('21-15-9-5, Sit up, Russian Twist')).toBeInTheDocument();

    await user.click(screen.getByText('+ Ajouter un exercice'));
    await user.selectOptions(screen.getByLabelText('Exercice'), 'Vélo');
    await user.type(screen.getByLabelText(/durée en minutes/i), '10');
    await user.click(screen.getByText("Valider l'exercice"));
    await user.click(screen.getByText('Monter'));
    await user.click(screen.getByText('Enregistrer le programme'));

    expect(getAllPrograms()[0].exercises).toEqual([
      { kind: 'cardio', exerciseName: 'Vélo', durationMin: 10, distanceKm: null },
      {
        kind: 'cardio',
        exerciseName: 'Circuit',
        durationMin: null,
        distanceKm: null,
        circuit: { reps: [21, 15, 9, 5], exercises: ['Sit up', 'Russian Twist'] },
      },
    ]);
  });

  it('supprime un programme seulement après confirmation', async () => {
    const user = userEvent.setup();
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    addProgram({ name: 'Séance dos', exercises: [cableRow] });
    render(<ProgramSectionWithState />);

    await user.click(screen.getByText('Supprimer'));
    expect(getAllPrograms()).toHaveLength(1);

    confirm.mockReturnValue(true);
    await user.click(screen.getByText('Supprimer'));
    expect(getAllPrograms()).toEqual([]);
  });
});
