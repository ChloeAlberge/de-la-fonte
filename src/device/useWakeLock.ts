import { useEffect } from 'react';

// Garde l'écran allumé tant que `isActive` est vrai, si le navigateur le permet.
export function useWakeLock(isActive: boolean): void {
  useEffect(() => {
    if (!isActive || !('wakeLock' in navigator)) return;

    let lock: WakeLockSentinel | null = null;
    let isCancelled = false;

    async function request() {
      if (document.visibilityState !== 'visible') return;
      try {
        const newLock = await navigator.wakeLock.request('screen');
        if (isCancelled) {
          await newLock.release();
        } else {
          lock = newLock;
        }
      } catch {
        // Refusé (batterie faible par exemple) : le chrono fonctionne quand même
      }
    }

    request();
    // Le navigateur libère le verrou quand l'app passe en arrière-plan
    document.addEventListener('visibilitychange', request);

    return () => {
      isCancelled = true;
      document.removeEventListener('visibilitychange', request);
      lock?.release().catch(() => {});
    };
  }, [isActive]);
}
