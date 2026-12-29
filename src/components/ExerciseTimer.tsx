import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { playSignal } from '../device/signal';
import type { SignalName } from '../device/sounds';
import { useWakeLock } from '../device/useWakeLock';
import type { ProgramStrengthExercise } from '../models/program';
import {
  buildTimerPhases,
  formatCountdown,
  getTimerPosition,
  type TimerPhase,
} from '../models/timer';

interface ExerciseTimerProps {
  exercise: ProgramStrengthExercise;
  onLog: () => void;
  onClose: () => void;
}

const PHASE_LABELS: Record<TimerPhase['kind'], string> = {
  prep: 'Prépare-toi',
  work: 'Effort',
  rest: 'Repos',
};

const COUNTDOWN_SECONDS = 3;

function getPhaseSignal(
  kind: TimerPhase['kind'] | undefined,
  setsCount: number
): SignalName | null {
  if (kind === 'prep') return null;
  if (kind) return kind;
  // Fin d'un repos lancé seul : c'est le moment de reprendre l'effort
  return setsCount > 0 ? 'finished' : 'work';
}

export function ExerciseTimer({ exercise, onLog, onClose }: ExerciseTimerProps) {
  const [phases] = useState(() => buildTimerPhases(exercise));
  const [now, setNow] = useState(() => Date.now());
  // Temps déjà écoulé avant la dernière reprise, et heure de cette reprise (null en pause)
  const [elapsedBefore, setElapsedBefore] = useState(0);
  const [runningSince, setRunningSince] = useState<number | null>(now);

  const elapsedMs = elapsedBefore + (runningSince === null ? 0 : now - runningSince);
  const position = getTimerPosition(phases, elapsedMs);
  const phaseIndex = position?.index ?? phases.length;
  const isFinished = position === null;
  const isPaused = runningSince === null;
  const setsCount = phases.filter((p) => p.kind === 'work').length;

  useWakeLock(!isFinished && !isPaused);

  useEffect(() => {
    if (isPaused || isFinished) return;

    const interval = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(interval);
  }, [isPaused, isFinished]);

  const remainingSeconds = position?.remainingSeconds ?? 0;
  const phaseSeconds = position?.phase.seconds ?? 0;
  const phaseSignal = getPhaseSignal(position?.phase.kind, setsCount);

  const lastTick = useRef({ phaseIndex, remainingSeconds });
  useEffect(() => {
    const previous = lastTick.current;
    lastTick.current = { phaseIndex, remainingSeconds };

    if (previous.phaseIndex !== phaseIndex) {
      if (phaseSignal) playSignal(phaseSignal);
    } else if (
      previous.remainingSeconds !== remainingSeconds &&
      remainingSeconds <= COUNTDOWN_SECONDS &&
      remainingSeconds < phaseSeconds
    ) {
      playSignal('countdown');
    }
  }, [phaseIndex, phaseSignal, remainingSeconds, phaseSeconds]);

  function togglePause() {
    const current = Date.now();
    if (runningSince === null) {
      setRunningSince(current);
    } else {
      setElapsedBefore(elapsedBefore + current - runningSince);
      setRunningSince(null);
    }
    setNow(current);
  }

  function skipPhase() {
    if (!position) return;

    const current = Date.now();
    setElapsedBefore(position.endMs);
    if (runningSince !== null) setRunningSince(current);
    setNow(current);
  }

  // Rendu hors de la page : reste visible en consultant l'historique ou le profil
  return createPortal(
    <div className={`timer-dock timer-${position?.phase.kind ?? 'finished'}`}>
      <div className="timer-exercise">
        {exercise.exerciseName}
        {position && setsCount > 1 && `, série ${position.phase.set} / ${setsCount}`}
      </div>

      {position ? (
        <>
          <div className="timer-phase">
            {PHASE_LABELS[position.phase.kind]}
            {isPaused && ' (en pause)'}
          </div>
          <div className="timer-countdown" role="timer">
            {formatCountdown(position.remainingSeconds)}
          </div>
          <div className="series-actions">
            <button onClick={togglePause}>{isPaused ? 'Reprendre' : 'Pause'}</button>
            <button onClick={skipPhase}>Passer</button>
            <button onClick={onClose}>Arrêter</button>
          </div>
        </>
      ) : (
        <>
          <div className="timer-phase">{setsCount > 0 ? 'Terminé' : 'Repos terminé'}</div>
          <div className="series-actions">
            {setsCount > 0 && <button onClick={onLog}>Saisir ma performance</button>}
            <button onClick={onClose}>Fermer</button>
          </div>
        </>
      )}
    </div>,
    document.body
  );
}
