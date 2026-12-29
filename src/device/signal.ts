import { SOUNDS, VIBRATIONS, type Note, type SignalName } from './sounds';

const SILENCE = 0.0001;

let audioContext: AudioContext | null = null;

// À appeler depuis un clic : les navigateurs bloquent le son sans action de l'utilisateur.
export function unlockSound(): void {
  if (typeof AudioContext === 'undefined') return;

  audioContext ??= new AudioContext();
  audioContext.resume().catch(() => {});
}

function playNote(context: AudioContext, note: Note): void {
  const start = context.currentTime + note.start;
  const end = start + note.duration;
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = note.wave;
  oscillator.frequency.setValueAtTime(note.frequency, start);
  if (note.slideTo) oscillator.frequency.exponentialRampToValueAtTime(note.slideTo, end);

  // Attaque et fin progressives, pour éviter les clics
  gain.gain.setValueAtTime(SILENCE, start);
  gain.gain.exponentialRampToValueAtTime(note.volume, start + 0.008);
  gain.gain.setValueAtTime(note.volume, start + note.duration / 2);
  gain.gain.exponentialRampToValueAtTime(SILENCE, end);

  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(end);
}

export function playSignal(name: SignalName): void {
  // Vibration absente sur iPhone
  if (VIBRATIONS[name].length > 0) navigator.vibrate?.(VIBRATIONS[name]);

  if (!audioContext) return;
  for (const note of SOUNDS[name]) {
    playNote(audioContext, note);
  }
}
