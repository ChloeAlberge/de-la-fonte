import { PAGES, type Page } from '../models/page';

interface NavBarProps {
  current: Page;
  isSessionActive: boolean;
}

export function NavBar({ current, isSessionActive }: NavBarProps) {
  return (
    <nav className="nav-bar" aria-label="Navigation principale">
      {PAGES.map(({ page, label }) => (
        <a key={page} href={`#${page}`} aria-current={page === current ? 'page' : undefined}>
          {label}
          {page === 'seance' && isSessionActive && (
            <span className="nav-session-dot" role="img" aria-label="en cours" />
          )}
        </a>
      ))}
    </nav>
  );
}
