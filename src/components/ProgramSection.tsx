import { useState } from 'react';
import type { NewProgram, Program } from '../models/program';
import {
  addProgram,
  deleteProgram,
  updateProgram,
} from '../storage/programStorage';
import { Modal } from './Modal';
import { ProgramForm } from './ProgramForm';

interface ProgramSectionProps {
  programs: Program[];
  onProgramsChanged: () => void;
  canLaunch: boolean;
  onLaunch: (program: Program) => void;
}

export function ProgramSection({
  programs,
  onProgramsChanged,
  canLaunch,
  onLaunch,
}: ProgramSectionProps) {
  // null : modale fermée, 'new' : création, Program : modification
  const [editing, setEditing] = useState<Program | 'new' | null>(null);

  function handleSave(data: NewProgram) {
    if (editing === null) return;

    if (editing === 'new') {
      addProgram(data);
    } else {
      updateProgram(editing.id, data);
    }
    onProgramsChanged();
    setEditing(null);
  }

  function handleDelete(program: Program) {
    const confirmed = window.confirm(`Supprimer "${program.name}" ?`);
    if (!confirmed) return;

    deleteProgram(program.id);
    onProgramsChanged();
  }

  return (
    <>
      <div className="panel">
        <h2>Mes programmes</h2>

        {programs.length === 0 ? (
          <p>Aucun programme pour l'instant.</p>
        ) : (
          <ul className="series-list">
            {programs.map((program) => (
              <li key={program.id}>
                <div className="series-entry-name">{program.name}</div>
                <div className="series-entry-data">
                  {program.exercises.length} exercice{program.exercises.length > 1 ? 's' : ''}
                </div>
                {canLaunch && (
                  <div className="series-actions">
                    <button className="launch-button" onClick={() => onLaunch(program)}>
                      Lancer
                    </button>
                  </div>
                )}
                <div className="series-actions">
                  <button onClick={() => setEditing(program)}>Modifier</button>
                  <button onClick={() => handleDelete(program)}>Supprimer</button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="series-actions">
          <button onClick={() => setEditing('new')}>+ Créer un programme</button>
        </div>
      </div>

      {editing !== null && (
        <Modal onClose={() => setEditing(null)}>
          <ProgramForm program={editing === 'new' ? null : editing} onSave={handleSave} />
        </Modal>
      )}
    </>
  );
}
