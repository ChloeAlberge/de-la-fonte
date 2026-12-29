import { useState, type ChangeEvent } from 'react';
import { saveFile } from '../device/saveFile';
import { parseBackup, type Backup } from '../models/backup';
import {
  createBackup,
  getLastBackupDate,
  importBackup,
  setLastBackupDate,
} from '../storage/backupStorage';

interface BackupSectionProps {
  onImported: () => void;
}

function count(value: number, singular: string): string {
  return `${value} ${singular}${value > 1 ? 's' : ''}`;
}

function describeContent(content: { series: number; sessions: number; programs: number }): string {
  return [
    count(content.series, 'saisie'),
    count(content.sessions, 'séance'),
    count(content.programs, 'programme'),
  ].join(', ');
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function BackupSection({ onImported }: BackupSectionProps) {
  const [lastBackup, setLastBackup] = useState(() => getLastBackupDate());
  const [pending, setPending] = useState<Backup | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleExport() {
    const backup = createBackup();
    const name = `de-la-fonte-${backup.exportedAt.slice(0, 10)}`;
    const isSaved = await saveFile(name, JSON.stringify(backup, null, 2));
    if (!isSaved) return;

    setLastBackupDate(backup.exportedAt);
    setLastBackup(backup.exportedAt);
    setMessage('Sauvegarde créée.');
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    const backup = parseBackup(await file.text());
    // Permet de choisir à nouveau le même fichier
    input.value = '';
    setPending(backup);
    setMessage(
      backup ? null : "Ce fichier n'est pas une sauvegarde De la Fonte. Rien n'a été modifié."
    );
  }

  function handleImport() {
    if (!pending) return;

    const added = importBackup(pending);
    const isEmpty = added.series + added.sessions + added.programs === 0;
    setPending(null);
    setMessage(isEmpty ? 'Tout était déjà présent.' : `Ajouté : ${describeContent(added)}.`);
    onImported();
  }

  return (
    <div className="panel">
      <h2>Mes données</h2>
      <p>
        {lastBackup
          ? `Dernière sauvegarde : ${formatDate(lastBackup)}`
          : 'Tes données sont uniquement sur cet appareil. Pense à les sauvegarder.'}
      </p>

      {pending ? (
        <>
          <p>
            Sauvegarde du {formatDate(pending.exportedAt)} :{' '}
            {describeContent({
              series: pending.series.length,
              sessions: pending.sessions.length,
              programs: pending.programs.length,
            })}
            . Ce qui manque sera ajouté, rien ne sera effacé.
          </p>
          <div className="series-actions">
            <button onClick={handleImport}>Importer</button>
            <button onClick={() => setPending(null)}>Annuler</button>
          </div>
        </>
      ) : (
        <div className="series-actions">
          <button onClick={handleExport}>Exporter mes données</button>
          <label className="file-button">
            Importer une sauvegarde
            <input
              type="file"
              accept=".json,.txt,application/json,text/plain"
              onChange={handleFileChange}
            />
          </label>
        </div>
      )}

      {message && <p role="status">{message}</p>}
    </div>
  );
}
