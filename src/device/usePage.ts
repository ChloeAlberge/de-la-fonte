import { useEffect, useSyncExternalStore } from 'react';
import { parsePage, type Page } from '../models/page';

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

// La page vient de l'adresse (#historique) : le bouton retour du téléphone
// fonctionne sans librairie de routage.
export function usePage(): Page {
  const page = useSyncExternalStore(subscribe, () => parsePage(window.location.hash));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  return page;
}
