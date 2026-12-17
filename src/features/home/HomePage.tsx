import { Link } from 'react-router-dom';
import { useSubjects } from '@/features/subjects/useSubjects';

export function HomePage() {
  const { subjects, error } = useSubjects();
  const today = new Date().toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <>
      <header className="page-head">
        <p className="muted first-up">{today}</p>
        <h1>Hoy</h1>
      </header>
      <section className="hero">
        <h2>Aquí verás tu día</h2>
        <p>Tarjetas por repasar, lo que planeaste hacer hoy, las próximas entregas y la cuenta regresiva de cada examen.</p>
      </section>
      <section className="card">
        <div className="card__head">
          <h2>Tus metas</h2>
          <Link to="/materias" className="muted small">Cambiar metas</Link>
        </div>
        {error && <p className="warn">{error}</p>}
        <ul className="goals">
          {subjects?.map((s) => (
            <li key={s.id}>
              <span className="dot" style={{ background: s.color }} />
              <span>{s.name}</span>
              <strong>{s.goal}</strong>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
