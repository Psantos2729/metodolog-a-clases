import { useState } from 'react';
import { Markdown } from '@/ui/Markdown';
import type { Lesson, QuizItem } from './api';

/** Editar título, apuntes (con vista previa), enlace de Obsidian y autoexamen; guarda todo junto. */
export function LessonEditor({ lesson, onSave, onCancel }: {
  lesson: Lesson;
  onSave: (patch: Partial<Lesson>) => Promise<boolean>;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(lesson.title);
  const [body, setBody] = useState(lesson.body);
  const [obsidian, setObsidian] = useState(lesson.obsidian_url ?? '');
  const [quiz, setQuiz] = useState<QuizItem[]>(lesson.quiz);
  const [msg, setMsg] = useState('');

  const setQ = (i: number, patch: Partial<QuizItem>) => setQuiz((list) => list.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const url = obsidian.trim();
    if (!title.trim()) return setMsg('Escribe un título');
    if (url && !url.startsWith('obsidian://')) return setMsg('El enlace de Obsidian empieza con obsidian:// (en Obsidian: clic derecho en la nota → Copiar URL de Obsidian)');
    const ok = await onSave({
      title: title.trim(),
      body,
      obsidian_url: url || null,
      quiz: quiz.filter((x) => x.q.trim()),
    });
    if (!ok) setMsg('No se guardó');
  }

  return (
    <form className="form" onSubmit={save}>
      <label className="form__field">
        <span className="muted small">Título</span>
        <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <div className="split">
        <label className="form__field">
          <span className="muted small">Apuntes (markdown; fórmulas con $...$ y $$...$$)</span>
          <textarea className="field mono" rows={18} value={body} onChange={(e) => setBody(e.target.value)} />
        </label>
        <div className="form__field">
          <span className="muted small">Vista previa</span>
          <div className="card preview"><Markdown text={body || '*Aún vacío*'} /></div>
        </div>
      </div>
      <label className="form__field">
        <span className="muted small">Nota en Obsidian (opcional)</span>
        <input className="field" placeholder="obsidian://open?vault=…&file=…" value={obsidian} onChange={(e) => setObsidian(e.target.value)} />
      </label>
      <fieldset className="card form">
        <legend className="muted small">Autoexamen: preguntas para cerrar la lección</legend>
        {quiz.map((x, i) => (
          <div key={i} className="form__pair quiz__edit">
            <textarea className="field" rows={2} aria-label={`Pregunta ${i + 1}`} placeholder="Pregunta" value={x.q} onChange={(e) => setQ(i, { q: e.target.value })} />
            <textarea className="field" rows={2} aria-label={`Respuesta ${i + 1}`} placeholder="Respuesta" value={x.a} onChange={(e) => setQ(i, { a: e.target.value })} />
            <button type="button" className="link-btn small" onClick={() => setQuiz((l) => l.filter((_, j) => j !== i))}>Quitar</button>
          </div>
        ))}
        <button type="button" className="btn btn--ghost" onClick={() => setQuiz((l) => [...l, { q: '', a: '' }])}>+ Pregunta</button>
      </fieldset>
      {msg && <p className="warn" role="status">{msg}</p>}
      <div className="quiz__row">
        <button className="btn btn--acc">Guardar</button>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  );
}
