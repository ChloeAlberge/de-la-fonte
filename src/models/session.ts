export interface Session {
  id: string;
  startedAt: string;
  endedAt: string | null;
  // Absents pour une séance libre et pour les séances antérieures aux programmes.
  // Le nom est copié pour que l'historique survive à la suppression du programme.
  programId?: string;
  programName?: string;
}
