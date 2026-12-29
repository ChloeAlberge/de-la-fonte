import { describe, it, expect, beforeEach } from 'vitest';
import { parseBackup, type Backup } from '../models/backup';
import type { NewSeries } from '../models/series';
import { createBackup, importBackup } from './backupStorage';
import { getProfile, setDisplayName } from './profileStorage';
import { addProgram, getAllPrograms, updateProgram } from './programStorage';
import { addSeries, getAllSeries } from './seriesStorage';
import { endSession, getActiveSession, getAllSessions, startSession } from './sessionStorage';

const row: NewSeries = {
  kind: 'strength',
  exerciseName: 'Seated Cable Row',
  bodyPart: 'haut_du_corps',
  equipmentType: 'machine',
  weightKg: 35,
  reps: 12,
  setsCount: 3,
  performedAt: '2026-12-01T10:00:00.000Z',
  sessionId: null,
};

function exportAndRead(): Backup {
  const backup = parseBackup(JSON.stringify(createBackup()));
  if (!backup) throw new Error('Sauvegarde illisible');
  return backup;
}

describe('backupStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('restaure tout sur un appareil vide', () => {
    setDisplayName('Chloé');
    const session = startSession();
    addSeries({ ...row, sessionId: session.id });
    endSession(session.id);
    addProgram({ name: 'Séance dos', exercises: [] });
    const backup = exportAndRead();

    localStorage.clear();

    expect(importBackup(backup)).toEqual({ series: 1, sessions: 1, programs: 1 });
    expect(getAllSeries()).toEqual(backup.series);
    expect(getAllSessions()).toEqual(backup.sessions);
    expect(getAllPrograms()).toEqual(backup.programs);
    expect(getProfile().displayName).toBe('Chloé');
  });

  it('complète l’existant sans l’écraser ni créer de doublon', () => {
    addSeries(row);
    const program = addProgram({ name: 'Séance dos', exercises: [] });
    const backup = exportAndRead();
    addSeries({ ...row, weightKg: 40 });
    updateProgram(program.id, { name: 'Dos lourd', exercises: [] });

    expect(importBackup(backup)).toEqual({ series: 0, sessions: 0, programs: 0 });
    expect(getAllSeries()).toHaveLength(2);
    expect(getAllPrograms()[0].name).toBe('Dos lourd');
  });

  it('termine une séance restée ouverte dans la sauvegarde', () => {
    const session = startSession();
    const performedAt = new Date(Date.now() + 60_000).toISOString();
    addSeries({ ...row, sessionId: session.id, performedAt });
    const backup = exportAndRead();
    localStorage.clear();

    importBackup(backup);

    expect(getActiveSession()).toBeNull();
    expect(getAllSessions()[0].endedAt).toBe(performedAt);
  });
});

describe('parseBackup', () => {
  it('refuse un fichier illisible, étranger ou abîmé', () => {
    localStorage.clear();
    const backup = createBackup();

    expect(parseBackup('pas du json')).toBeNull();
    expect(parseBackup('{"nom":"autre app"}')).toBeNull();
    expect(parseBackup(JSON.stringify({ ...backup, series: [{ id: 1 }] }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...backup, programs: undefined }))).toBeNull();
  });
});
