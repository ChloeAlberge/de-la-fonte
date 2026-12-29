import { describe, it, expect } from 'vitest';
import type { CardioSeries, Series, StrengthSeries } from '../models/series';
import type { Session } from '../models/session';
import {
  buildHistory,
  computeProgress,
  formatSessionDuration,
  groupByExercise,
} from './historyStats';

function makeSession(id: string, day: string, programName?: string): Session {
  return {
    id,
    startedAt: `2026-12-${day}T10:00:00.000Z`,
    endedAt: `2026-12-${day}T11:05:00.000Z`,
    ...(programName && { programId: `prog-${programName}`, programName }),
  };
}

function makeStrength(sessionId: string | null, day: string, data: Partial<StrengthSeries>): Series {
  return {
    id: `${sessionId}-${day}-${data.weightKg}`,
    kind: 'strength',
    exerciseName: 'Leg Extension',
    bodyPart: 'bas_du_corps',
    equipmentType: 'machine',
    weightKg: 30,
    reps: 10,
    setsCount: 3,
    performedAt: `2026-12-${day}T10:30:00.000Z`,
    sessionId,
    ...data,
  };
}

function makeCircuit(sessionId: string, day: string, durationMin: number | null): CardioSeries {
  return {
    id: `${sessionId}-circuit`,
    kind: 'cardio',
    exerciseName: 'Circuit',
    bodyPart: 'full_body',
    distanceKm: null,
    durationMin,
    circuit: { reps: [21, 15], exercises: ['Sit up'] },
    performedAt: `2026-12-${day}T10:50:00.000Z`,
    sessionId,
  };
}

function progressBetween(before: Series[], now: Series[]) {
  const history = buildHistory([...before, ...now], [makeSession('a', '01'), makeSession('b', '08')], []);
  return computeProgress(history, 'b', groupByExercise(history[0].series)[0]);
}

describe('buildHistory', () => {
  it('trie les séances de la plus récente à la plus ancienne et ignore les vides', () => {
    const sessions = [makeSession('a', '01', 'Dos'), makeSession('b', '08'), makeSession('vide', '09')];
    const history = buildHistory(
      [makeStrength('a', '01', {}), makeStrength('b', '08', {})],
      sessions,
      []
    );

    expect(history.map((e) => e.title)).toEqual(['Séance libre', 'Dos']);
  });

  it('regroupe par jour les saisies sans séance', () => {
    const history = buildHistory(
      [
        makeStrength(null, '01', { weightKg: 20 }),
        makeStrength(null, '01', { weightKg: 25 }),
        makeStrength(null, '02', {}),
      ],
      [],
      []
    );

    expect(history.map((e) => [e.title, e.series.length])).toEqual([
      ['Hors séance', 1],
      ['Hors séance', 2],
    ]);
  });

  it('suit le nom d’un programme renommé', () => {
    const history = buildHistory(
      [makeStrength('a', '01', {})],
      [makeSession('a', '01', 'Dos')],
      [{ id: 'prog-Dos', name: 'Dos lourd', exercises: [] }]
    );

    expect(history[0].title).toBe('Dos lourd');
  });
});

describe('computeProgress', () => {
  it('compare la série la plus lourde de chaque séance', () => {
    const before = [makeStrength('a', '01', { weightKg: 30 }), makeStrength('a', '01', { weightKg: 35 })];
    const now = [makeStrength('b', '08', { weightKg: 37.5 }), makeStrength('b', '08', { weightKg: 32 })];

    expect(progressBetween(before, now)).toEqual({ label: '+2.5kg', trend: 'better' });
    expect(progressBetween(now.map((s) => ({ ...s, sessionId: 'a', performedAt: '2026-12-01T10:30:00.000Z' })), [makeStrength('b', '08', { weightKg: 35 })])).toEqual({
      label: '2.5kg de moins',
      trend: 'lower',
    });
  });

  it('à poids égal, compare les répétitions', () => {
    expect(
      progressBetween([makeStrength('a', '01', { reps: 10 })], [makeStrength('b', '08', { reps: 12 })])
    ).toEqual({ label: '+2 reps', trend: 'better' });
  });

  it('compte un circuit plus rapide comme un progrès', () => {
    expect(progressBetween([makeCircuit('a', '01', 13)], [makeCircuit('b', '08', 12)])).toEqual({
      label: '1 min de moins',
      trend: 'better',
    });
  });

  it('ne compare pas sans précédent comparable', () => {
    expect(
      progressBetween(
        [makeStrength('a', '01', { equipmentType: 'poids_libre' })],
        [makeStrength('b', '08', {})]
      )
    ).toBeNull();
  });
});

describe('formatSessionDuration', () => {
  it('affiche heures et minutes, ou en cours', () => {
    const session = makeSession('a', '01');

    expect(formatSessionDuration(session)).toBe('1 h 05');
    expect(formatSessionDuration({ ...session, endedAt: null })).toBe('en cours');
  });
});
