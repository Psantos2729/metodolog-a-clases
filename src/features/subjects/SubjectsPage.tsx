import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KIND_LABEL, type Subject } from './defaults';
import { useSubjects } from './useSubjects';

function GoalInput({ subject, onSave }: { subject: Subject; onSave: (goal: number) => Promise<boolean> }) {
  const [value, setValue] = useState(String(subject.goal));
  const [status, setStatus] = useState('');
  const id = `meta-${subject.id}`;

  async function save() {
    const goal = Number(value);
    if (value.trim() === '' || !(goal >= 0 && goal <= 100)) {
      setStatus('Entre 0 y 100');
      return;
    }
    if (goal === subject.goal) return;
    setStatus((await onSave(goal)) ? 'Guardado' : 'No se guardó');
  }

  return (
    <div className="goal">
      <label htmlFor={id} className="muted small">Meta</label>
      <input
        id={id}
        className="goal__input"
        inputMode="decimal"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      />
      <span className="muted small" role="status">{status}</span>
    </div>
  );
}

export function SubjectsPage() {
  const { subjects, error, setGoal } = useSubjects();
  return (
    <>
      <header className="page-head">
        <h1>Materias</h1>
        <p className="muted">Cada materia suma 100: 60 de exámenes y 40 de tareas. Pon la nota que quieres sacar.</p>
      </header>
      {error && <p className="warn">{error}</p>}
      {!subjects && !error && <p className="muted">Cargando materias…</p>}
      {subjects && (
        <ul className="card list">
          {subjects.map((s) => (
            <li key={s.id} className="list__row">
              <span className="dot" style={{ background: s.color }} />
              <Link to={`/materias/${s.id}`} className="list__name">
                {s.name}
                {KIND_LABEL[s.kind] && <span className="muted small"> · {KIND_LABEL[s.kind]}</span>}
              </Link>
              <GoalInput subject={s} onSave={(goal) => setGoal(s.id, goal)} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
