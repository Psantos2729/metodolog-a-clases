import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthProvider';
import { FloatingBoard } from '@/features/board/FloatingBoard';
import { useMoodleAutoSync } from '@/features/moodle/api';

const links = [
  { to: '/', label: 'Hoy' },
  { to: '/tareas', label: 'Tareas' },
  { to: '/materias', label: 'Materias' },
  { to: '/repaso', label: 'Repaso' },
  { to: '/bitacora', label: 'Bitácora' },
  { to: '/ajustes', label: 'Ajustes' },
];

export function Logo() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
      <rect x="2" y="5" width="26" height="20" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M8 18l4-5 3 3 5-6" fill="none" stroke="var(--acc)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Layout() {
  const { signOut } = useAuth();
  useMoodleAutoSync();
  return (
    <div className="shell">
      <nav className="side" aria-label="Principal">
        <div className="brand">
          <Logo />
          <span>Metodología</span>
        </div>
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.to === '/'} className="side__link">
            {l.label}
          </NavLink>
        ))}
        <button type="button" className="side__link side__out" onClick={signOut}>
          Salir
        </button>
      </nav>
      <main className="main">
        <Outlet />
      </main>
      <FloatingBoard />
    </div>
  );
}
