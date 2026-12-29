import type { Backup } from '../models/backup';
import type { Session } from '../models/session';
import { getProfile, setDisplayName } from './profileStorage';
import { addMissingPrograms, getAllPrograms } from './programStorage';
import { addMissingSeries, getAllSeries } from './seriesStorage';
import { addMissingSessions, getAllSessions } from './sessionStorage';

const LAST_BACKUP_KEY = 'de-la-fonte:last-backup';

export interface ImportResult {
  series: number;
  sessions: number;
  programs: number;
}

export function createBackup(): Backup {
  return {
    app: 'de-la-fonte',
    version: 1,
    exportedAt: new Date().toISOString(),
    displayName: getProfile().displayName,
    series: getAllSeries(),
    sessions: getAllSessions(),
    programs: getAllPrograms(),
  };
}

// Une séance encore ouverte dans la sauvegarde est terminée à sa dernière saisie :
// sinon elle entrerait en conflit avec la séance en cours sur cet appareil.
function closeSession(session: Session, backup: Backup): Session {
  if (session.endedAt !== null) return session;

  const lastDate = backup.series
    .filter((s) => s.sessionId === session.id)
    .reduce((last, s) => (s.performedAt > last ? s.performedAt : last), session.startedAt);

  return { ...session, endedAt: lastDate };
}

// Ajoute ce qui manque sans modifier ni effacer l'existant. Renvoie le nombre d'ajouts.
export function importBackup(backup: Backup): ImportResult {
  if (getProfile().displayName === '' && backup.displayName !== '') {
    setDisplayName(backup.displayName);
  }

  return {
    series: addMissingSeries(backup.series),
    sessions: addMissingSessions(backup.sessions.map((s) => closeSession(s, backup))),
    programs: addMissingPrograms(backup.programs),
  };
}

export function getLastBackupDate(): string | null {
  return localStorage.getItem(LAST_BACKUP_KEY);
}

export function setLastBackupDate(date: string): void {
  localStorage.setItem(LAST_BACKUP_KEY, date);
}
