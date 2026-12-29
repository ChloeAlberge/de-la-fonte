export type SignalName = 'countdown' | 'work' | 'rest' | 'finished';

export interface Note {
  frequency: number;
  // Glisse jusqu'à cette fréquence si elle est définie
  slideTo?: number;
  start: number;
  duration: number;
  wave: OscillatorType;
  volume: number;
}

// Tous les sons du chrono sont ici : modifier les notes suffit pour les personnaliser.
// Fréquences en hertz, temps en secondes, volume de 0 à 1.
export const SOUNDS: Record<SignalName, Note[]> = {
  // Bip net, joué à 3, 2 et 1 seconde de la fin
  countdown: [{ frequency: 660, start: 0, duration: 0.09, wave: 'square', volume: 0.16 }],
  // « Go ! » : deux notes qui montent
  work: [
    { frequency: 523, start: 0, duration: 0.1, wave: 'square', volume: 0.2 },
    { frequency: 1047, start: 0.11, duration: 0.28, wave: 'square', volume: 0.22 },
  ],
  // Souffle : glissé vers le grave
  rest: [
    { frequency: 700, slideTo: 220, start: 0, duration: 0.6, wave: 'triangle', volume: 0.45 },
  ],
  // Fanfare courte
  finished: [
    { frequency: 392, start: 0, duration: 0.09, wave: 'square', volume: 0.18 },
    { frequency: 392, start: 0.13, duration: 0.09, wave: 'square', volume: 0.18 },
    { frequency: 392, start: 0.26, duration: 0.09, wave: 'square', volume: 0.18 },
    { frequency: 523, start: 0.39, duration: 0.6, wave: 'square', volume: 0.16 },
    { frequency: 659, start: 0.39, duration: 0.6, wave: 'square', volume: 0.12 },
  ],
};

// Durées en millisecondes, en alternant vibration et pause
export const VIBRATIONS: Record<SignalName, number[]> = {
  countdown: [],
  work: [400],
  rest: [150, 100, 150],
  finished: [150, 100, 150, 100, 500],
};
