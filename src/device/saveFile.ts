function download(name: string, content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${name}.json`;
  link.click();
  // Laisse au navigateur le temps de lire le fichier
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

// Ouvre le menu de partage sur téléphone, télécharge le fichier sinon.
// Renvoie false si le partage est annulé.
export async function saveFile(name: string, content: string): Promise<boolean> {
  // En .txt : les navigateurs n'autorisent pas toujours le partage de fichiers .json
  const file = new File([content], `${name}.txt`, { type: 'text/plain' });
  const isTouchDevice = window.matchMedia?.('(pointer: coarse)').matches ?? false;

  if (isTouchDevice && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return false;
      // Partage refusé par le téléphone : on télécharge
    }
  }

  download(name, content);
  return true;
}
