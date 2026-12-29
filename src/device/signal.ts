let audioContext: AudioContext | null = null;

// À appeler depuis un clic : les navigateurs bloquent le son sans action de l'utilisateur.
export function unlockSound(): void {
  if (typeof AudioContext === 'undefined') return;

  audioContext ??= new AudioContext();
  audioContext.resume().catch(() => {});
}

function beep(context: AudioContext, delaySeconds: number): void {
  const start = context.currentTime + delaySeconds;
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = 'square';
  oscillator.frequency.value = 880;
  gain.gain.setValueAtTime(0.25, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);

  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + 0.2);
}

// Un bip à chaque changement de phase, trois à la fin.
export function playSignal(isFinished: boolean): void {
  const count = isFinished ? 3 : 1;

  // Absent sur iPhone
  navigator.vibrate?.(Array.from({ length: count * 2 - 1 }, (_, i) => (i % 2 === 0 ? 250 : 100)));

  if (!audioContext) return;
  for (let i = 0; i < count; i++) {
    beep(audioContext, i * 0.3);
  }
}
