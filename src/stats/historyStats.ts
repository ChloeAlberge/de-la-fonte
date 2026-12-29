import { formatCircuitReps } from '../models/circuit';
import { formatDuration } from '../models/duration';
import type { Program } from '../models/program';
import type { Series, StrengthSeries } from '../models/series';
import type { Session } from '../models/session';

// Une séance, ou les saisies d'une journée faites sans séance
export interface HistoryEntry {
  id: string;
  title: string;
  date: string;
  // null pour une journée sans séance
  session: Session | null;
  series: Series[];
}

export interface ExerciseGroup {
  key: string;
  name: string;
  series: Series[];
}

export interface Progress {
  label: string;
  trend: 'better' | 'same' | 'lower';
}

function getTitle(session: Session, programs: Program[]): string {
  // Nom actuel du programme s'il existe encore, sinon celui gardé par la séance
  const program = programs.find((p) => p.id === session.programId);
  return program?.name ?? session.programName ?? 'Séance libre';
}

// De la plus récente à la plus ancienne. Les séances sans saisie sont ignorées.
export function buildHistory(
  series: Series[],
  sessions: Session[],
  programs: Program[]
): HistoryEntry[] {
  const entries = new Map<string, HistoryEntry>();
  const sorted = [...series].sort((a, b) => a.performedAt.localeCompare(b.performedAt));

  for (const s of sorted) {
    const session = sessions.find(({ id }) => id === s.sessionId) ?? null;
    const id = session?.id ?? new Date(s.performedAt).toDateString();
    const entry = entries.get(id);

    if (entry) {
      entry.series.push(s);
    } else {
      entries.set(id, {
        id,
        title: session ? getTitle(session, programs) : 'Hors séance',
        date: session?.startedAt ?? s.performedAt,
        session,
        series: [s],
      });
    }
  }

  return [...entries.values()].sort((a, b) => b.date.localeCompare(a.date));
}

// Seules des performances de même clé sont comparables :
// même équipement en musculation, même circuit en cardio.
function getExerciseKey(s: Series): string {
  if (s.kind === 'strength') return `${s.exerciseName}|${s.equipmentType}`;
  if (!s.circuit) return `${s.exerciseName}|cardio`;
  return [s.exerciseName, formatCircuitReps(s.circuit.reps), ...s.circuit.exercises].join('|');
}

export function groupByExercise(series: Series[]): ExerciseGroup[] {
  const groups = new Map<string, ExerciseGroup>();

  for (const s of series) {
    const key = getExerciseKey(s);
    const group = groups.get(key);
    if (group) {
      group.series.push(s);
    } else {
      groups.set(key, { key, name: s.exerciseName, series: [s] });
    }
  }

  return [...groups.values()];
}

// La plus lourde, puis la plus longue en répétitions, puis en temps
function findBestStrength(series: Series[]): StrengthSeries | null {
  const strength = series.filter((s): s is StrengthSeries => s.kind === 'strength');
  strength.sort(
    (a, b) =>
      (b.weightKg ?? 0) - (a.weightKg ?? 0) ||
      (b.reps ?? 0) - (a.reps ?? 0) ||
      (b.durationSec ?? 0) - (a.durationSec ?? 0)
  );
  return strength[0] ?? null;
}

function findBestCircuitMinutes(series: Series[]): number | null {
  const durations = series.flatMap((s) =>
    s.kind === 'cardio' && s.circuit && s.durationMin !== null ? [s.durationMin] : []
  );
  return durations.length > 0 ? Math.min(...durations) : null;
}

const round = (value: number) => Math.round(value * 100) / 100;

function compareSeries(current: Series[], previous: Series[]): Progress | null {
  const bestNow = findBestStrength(current);
  const bestBefore = findBestStrength(previous);

  if (bestNow && bestBefore) {
    const differences: [number, (value: number) => string][] = [
      [(bestNow.weightKg ?? 0) - (bestBefore.weightKg ?? 0), (v) => `${round(v)}kg`],
      // Sans valeur des deux côtés, pas de comparaison possible
      [bestNow.reps && bestBefore.reps ? bestNow.reps - bestBefore.reps : 0, (v) => `${v} reps`],
      [
        bestNow.durationSec && bestBefore.durationSec
          ? bestNow.durationSec - bestBefore.durationSec
          : 0,
        formatDuration,
      ],
    ];
    const change = differences.find(([value]) => value !== 0);

    if (!change) return { label: 'identique', trend: 'same' };
    const [value, format] = change;
    return value > 0
      ? { label: `+${format(value)}`, trend: 'better' }
      : { label: `${format(-value)} de moins`, trend: 'lower' };
  }

  const minutesNow = findBestCircuitMinutes(current);
  const minutesBefore = findBestCircuitMinutes(previous);
  if (minutesNow === null || minutesBefore === null) return null;

  const difference = round(minutesNow - minutesBefore);
  if (difference === 0) return { label: 'identique', trend: 'same' };
  // Pour un circuit, aller plus vite est un progrès
  return difference < 0
    ? { label: `${-difference} min de moins`, trend: 'better' }
    : { label: `${difference} min de plus`, trend: 'lower' };
}

// Compare la meilleure série du jour à celle de la fois précédente sur le même exercice.
export function computeProgress(
  history: HistoryEntry[],
  entryId: string,
  group: ExerciseGroup
): Progress | null {
  const index = history.findIndex(({ id }) => id === entryId);

  for (const older of history.slice(index + 1)) {
    const previous = older.series.filter((s) => getExerciseKey(s) === group.key);
    if (previous.length > 0) return compareSeries(group.series, previous);
  }

  return null;
}

export function formatSessionDuration(session: Session): string {
  if (session.endedAt === null) return 'en cours';

  const ms = new Date(session.endedAt).getTime() - new Date(session.startedAt).getTime();
  const minutes = Math.max(1, Math.round(ms / 60_000));
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
}

export function formatHistoryDate(date: string): string {
  const day = new Date(date);
  const text = day.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(day.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }),
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}
