export type Page = 'seance' | 'historique' | 'profil';

export const PAGES: { page: Page; label: string }[] = [
  { page: 'seance', label: 'Séance' },
  { page: 'historique', label: 'Historique' },
  { page: 'profil', label: 'Profil' },
];

// Adresse inconnue ou absente : page Séance
export function parsePage(hash: string): Page {
  return PAGES.find(({ page }) => hash === `#${page}`)?.page ?? 'seance';
}
