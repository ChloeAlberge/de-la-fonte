import type { Session } from '../models/session';

interface ActiveSessionBarProps {
  session: Session | null;
  onStart: () => void;
  onEnd: () => void;
}

export function ActiveSessionBar({ session, onStart, onEnd }: ActiveSessionBarProps) {
  if (!session) {
    return (
      <div className="session-indicator">
        <div className="session-status-row">
          <span className="session-dot" />
          <button onClick={onStart}>Démarrer une séance</button>
        </div>
      </div>
    );
  }

  return (
    <div className="session-indicator">
      <div className="session-status-row">
        <span className="session-dot active" />
        <span className="session-status-text">
          {session.programName ?? 'Séance'} en cours depuis{' '}
          {new Date(session.startedAt).toLocaleTimeString()}
        </span>
      </div>
      <button onClick={onEnd}>Terminer la séance</button>
    </div>
  );
}
