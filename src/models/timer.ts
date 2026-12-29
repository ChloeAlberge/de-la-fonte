import type { ProgramStrengthExercise } from './program';

export interface TimerPhase {
  kind: 'prep' | 'work' | 'rest';
  seconds: number;
  set: number;
}

export interface TimerPosition {
  index: number;
  phase: TimerPhase;
  remainingSeconds: number;
  endMs: number;
}

const PREP_SECONDS = 5;

// En répétitions : un seul repos, à lancer entre deux séries.
// En temps sans repos défini : une série à la fois, faute de savoir quand enchaîner.
export function buildTimerPhases(exercise: ProgramStrengthExercise): TimerPhase[] {
  const { workSeconds, restSeconds, targetSets } = exercise;

  if (workSeconds === null) {
    return restSeconds === null ? [] : [{ kind: 'rest', seconds: restSeconds, set: 1 }];
  }

  const phases: TimerPhase[] = [{ kind: 'prep', seconds: PREP_SECONDS, set: 1 }];
  const setsCount = restSeconds === null ? 1 : targetSets;

  for (let set = 1; set <= setsCount; set++) {
    phases.push({ kind: 'work', seconds: workSeconds, set });
    if (restSeconds !== null && set < setsCount) {
      phases.push({ kind: 'rest', seconds: restSeconds, set });
    }
  }

  return phases;
}

// Calculé depuis le temps écoulé, et non décompté : reste juste après une mise en veille.
export function getTimerPosition(phases: TimerPhase[], elapsedMs: number): TimerPosition | null {
  let endMs = 0;

  for (const [index, phase] of phases.entries()) {
    endMs += phase.seconds * 1000;
    if (elapsedMs < endMs) {
      return { index, phase, remainingSeconds: Math.ceil((endMs - elapsedMs) / 1000), endMs };
    }
  }

  return null;
}

export function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}
