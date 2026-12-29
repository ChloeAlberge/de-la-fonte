import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BackupSection } from './BackupSection';
import { saveFile } from '../device/saveFile';
import { createBackup } from '../storage/backupStorage';
import { addProgram, getAllPrograms } from '../storage/programStorage';

vi.mock('../device/saveFile');

describe('BackupSection', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('exporte et retient la date, sauf si le partage est annulé', async () => {
    const user = userEvent.setup();
    vi.mocked(saveFile).mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    render(<BackupSection onImported={() => {}} />);

    await user.click(screen.getByText('Exporter mes données'));
    expect(screen.queryByText(/dernière sauvegarde/i)).not.toBeInTheDocument();

    await user.click(screen.getByText('Exporter mes données'));
    expect(await screen.findByText(/dernière sauvegarde/i)).toBeInTheDocument();
  });

  it('montre le contenu et n’importe qu’après confirmation', async () => {
    const user = userEvent.setup();
    const onImported = vi.fn();
    addProgram({ name: 'Séance dos', exercises: [] });
    const file = new File([JSON.stringify(createBackup())], 'sauvegarde.json');
    localStorage.clear();
    render(<BackupSection onImported={onImported} />);

    await user.upload(screen.getByLabelText('Importer une sauvegarde'), file);
    expect(await screen.findByText(/0 saisie, 0 séance, 1 programme/)).toBeInTheDocument();
    expect(getAllPrograms()).toEqual([]);

    await user.click(screen.getByText('Importer'));
    expect(getAllPrograms()).toHaveLength(1);
    expect(onImported).toHaveBeenCalledOnce();
  });

  it('refuse un fichier invalide', async () => {
    const user = userEvent.setup();
    render(<BackupSection onImported={() => {}} />);

    await user.upload(
      screen.getByLabelText('Importer une sauvegarde'),
      new File(['bonjour'], 'notes.txt')
    );

    expect(await screen.findByRole('status')).toHaveTextContent("n'est pas une sauvegarde");
  });
});
