import type { BodyPart } from './exercise';
import type { EquipmentType } from './series';

export interface ProgramExercise {
  exerciseName: string;
  bodyPart: BodyPart;
  equipmentType: EquipmentType;
  targetSets: number;
  targetReps: number | null;
  workSeconds: number | null;
  restSeconds: number | null;
  machineSettings: string;
}

export interface Program {
  id: string;
  name: string;
  exercises: ProgramExercise[];
}

export type NewProgram = Omit<Program, 'id'>;