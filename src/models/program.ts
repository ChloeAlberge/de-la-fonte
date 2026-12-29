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
export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
 
  if (minutes === 0) return `${seconds} s`;
  if (seconds === 0) return `${minutes} min`;
  return `${minutes} min ${seconds} s`;
}
 
export function describeProgramExercise(exercise: ProgramExercise): string {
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
 