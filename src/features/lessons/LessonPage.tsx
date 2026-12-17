import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSubjects } from '@/features/subjects/useSubjects';
import { Markdown } from '@/ui/Markdown';
import { useLesson } from './api';
import { downloadMd } from './exportMd';
import { LessonEditor } from './LessonEditor';
import { SelfQuiz } from './SelfQuiz';

export function LessonPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { subjects } = useSubjects();
  const { lesson, error, save, remove } = useLesson(id);
  const [editing, setEditing] = useState(params.has('editar'));
  if (error) return <p className="warn">{error}. <Link to="/materias">Volver a Materias</Link></p>;
  if (!lesson) return <p className="muted">Cargando…</p>;
  const subject = subjects?.find((s) => s.id === lesson.subject_id);
  const back = subject ? `/materias/${subject.id}` : '/materias';

  async function del() {
    if (window.confirm(`¿Borrar «${lesson!.title}»? No se puede deshacer.`) && (await remove())) navigate(back);
  }

  return (
    <>
      <header className="page-head">
        <Link to={back} className="muted small">← {subject?.name ?? 'Materia'}</Link>
        <h1>{lesson.title}</h1>
      </header>
      {editing ? (
        <LessonEditor
          lesson={lesson}
          onCancel={() => setEditing(false)}
          onSave={async (patch) => {
            const ok = await save(patch);
            if (ok) setEditing(false);
            return ok;
          }}
        />
      ) : (
        <>
          <div className="tools">
            <button type="button" className="btn btn--acc" onClick={() => setEditing(true)}>Editar</button>
            {lesson.obsidian_url && <a className="btn btn--ghost" href={lesson.obsidian_url}>Abrir en Obsidian</a>}
            <button type="button" className="btn btn--ghost" onClick={() => downloadMd(lesson)}>Exportar .md</button>
            <button type="button" className="btn btn--risk" onClick={del}>Borrar</button>
          </div>
          <article className="card">
            {lesson.body.trim() ? <Markdown text={lesson.body} /> : <p className="muted">Sin apuntes todavía. Toca Editar para escribir.</p>}
          </article>
          <SelfQuiz quiz={lesson.quiz} />
        </>
      )}
    </>
  );
}
