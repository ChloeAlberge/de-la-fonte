import type { Program } from './program';
import type { Series } from './series';
import type { Session } from './session';

export interface Backup {
  app: 'de-la-fonte';
  version: 1;
  exportedAt: string;
  displayName: string;
  series: Series[];
  sessions: Session[];
  programs: Program[];
}

type Fields = Record<string, unknown>;

function isFields(value: unknown): value is Fields {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasStrings(value: unknown, ...keys: string[]): value is Fields {
  return isFields(value) && keys.every((key) => typeof value[key] === 'string');
}

function isSeries(value: unknown): boolean {
  return (
    hasStrings(value, 'id', 'exerciseName', 'performedAt') &&
    (value.kind === 'strength' || value.kind === 'cardio')
  );
}

function isSession(value: unknown): boolean {
  return (
    hasStrings(value, 'id', 'startedAt') &&
    (value.endedAt === null || typeof value.endedAt === 'string')
  );
}

function isProgram(value: unknown): boolean {
  return (
    hasStrings(value, 'id', 'name') &&
    Array.isArray(value.exercises) &&
    value.exercises.every((exercise) => hasStrings(exercise, 'exerciseName'))
  );
}

function isListOf(value: unknown, isItem: (item: unknown) => boolean): boolean {
  return Array.isArray(value) && value.every(isItem);
}

// Renvoie null si le fichier n'est pas une sauvegarde lisible de l'app.
export function parseBackup(content: string): Backup | null {
  let data: unknown;
  try {
    data = JSON.parse(content);
  } catch {
    return null;
  }

  const isValid =
    hasStrings(data, 'exportedAt', 'displayName') &&
    data.app === 'de-la-fonte' &&
    data.version === 1 &&
    isListOf(data.series, isSeries) &&
    isListOf(data.sessions, isSession) &&
    isListOf(data.programs, isProgram);

  return isValid ? (data as unknown as Backup) : null;
}
