export type EquipmentType = 'machine' | 'poids_libre' | 'poids_du_corps';

import { formatCircuitReps, type Circuit } from './circuit';
import { formatDuration } from './duration';
import type { BodyPart } from './exercise';

interface BaseSeries {
  id: string;
  exerciseName: string;
  performedAt: string;
  sessionId: string | null;
  bodyPart: BodyPart;
}

export interface StrengthSeries extends BaseSeries {
  kind: 'strength';
  equipmentType: EquipmentType;
  weightKg: number | null;
  reps: number | null;
  setsCount: number;
  // Durée d'une série, absente des séries enregistrées avant cet ajout
  durationSec?: number | null;
}

export interface CardioSeries extends BaseSeries {
  kind: 'cardio';
  distanceKm: number | null;
  // Facultative pour un circuit
  durationMin: number | null;
  circuit?: Circuit;
}

export type Series = StrengthSeries | CardioSeries;

export type NewSeries = Omit<StrengthSeries, 'id'> | Omit<CardioSeries, 'id'>;

export function describeStrengthSeries(series: StrengthSeries): string {
  const parts = [series.weightKg !== null ? `${series.weightKg}kg` : 'sans charge'];
  if (series.reps !== null) parts.push(`${series.reps} reps`);
  if (series.durationSec) parts.push(formatDuration(series.durationSec));
  parts.push(`${series.setsCount} série(s)`);

  return parts.join(' × ');
}

export function describeCardio(
  cardio: Pick<CardioSeries, 'distanceKm' | 'durationMin' | 'circuit'>
): string {
  const { distanceKm, durationMin, circuit } = cardio;
  const parts: string[] = [];

  if (circuit) parts.push(formatCircuitReps(circuit.reps));
  if (durationMin !== null) parts.push(`${durationMin} min`);
  if (distanceKm !== null) parts.push(`${distanceKm}km`);
  if (circuit) parts.push(...circuit.exercises);

  return parts.join(', ');
}

export function describeSeries(series: Series): string {
  return series.kind === 'cardio' ? describeCardio(series) : describeStrengthSeries(series);
}
