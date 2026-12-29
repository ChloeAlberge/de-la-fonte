import { formatDuration } from './duration';
import type { BodyPart } from './exercise';
import type { Circuit } from './circuit';
import { describeCardio, type EquipmentType } from './series';

export interface ProgramStrengthExercise {
  // Absent des programmes créés avant l'ajout du cardio
  kind?: 'strength';
  exerciseName: string;
  bodyPart: BodyPart;
  equipmentType: EquipmentType;
  targetSets: number;
  targetReps: number | null;
  workSeconds: number | null;
  restSeconds: number | null;
  machineSettings: string;
}

export interface ProgramCardioExercise {
  kind: 'cardio';
  exerciseName: string;
  durationMin: number | null;
  distanceKm: number | null;
  circuit?: Circuit;
}

export type ProgramExercise = ProgramStrengthExercise | ProgramCardioExercise;

export interface Program {
  id: string;
  name: string;
  exercises: ProgramExercise[];
}

export type NewProgram = Omit<Program, 'id'>;
export function describeProgramExercise(exercise: ProgramExercise): string {
  if (exercise.kind === 'cardio') return describeCardio(exercise) || 'cardio';

  const { targetSets, targetReps, workSeconds, restSeconds, machineSettings } = exercise;

  let target = `${targetSets} série${targetSets > 1 ? 's' : ''}`;
  if (workSeconds !== null) {
    target += ` × ${formatDuration(workSeconds)}`;
  } else if (targetReps !== null) {
    target += ` × ${targetReps} reps`;
  }

  const parts = [target];
  if (restSeconds !== null) parts.push(`repos ${formatDuration(restSeconds)}`);
  if (machineSettings !== '') parts.push(machineSettings);

  return parts.join(', ');
}
