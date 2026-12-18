import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { copyUrl } from './copy';

interface Template { id: string; name: string; url: string }

export function useTemplates(subjectId: string) {
  const [list, setList] = useState<Template[]>([]);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    supabase?.from('templates').select('id, name, url').eq('subject_id', subjectId).order('created_at')
      .then(({ data }) => setList(data ?? []));
  }, [subjectId, tick]);
  return { list, reload: () => setTick((n) => n + 1) };
}

/** Botones «Empezar con …»: abren una copia nueva de la plantilla en Google Docs. */
export function StartButtons({ subjectId }: { subjectId: string }) {
  const { list } = useTemplates(subjectId);
  if (!list.length) return null;
  return (
    <div className="tools">
      {list.map((t) => (
        <a key={t.id} className="btn btn--ghost" href={copyUrl(t.url) ?? '#'} target="_blank" rel="noreferrer">Empezar con «{t.name}» ↗</a>
      ))}
    </div>
  );
}

/** En la materia: tus plantillas de Google Doc y un formulario para agregar otra. */
export function SubjectTemplates({ subjectId }: { subjectId: string }) {
  const { list, reload } = useTemplates(subjectId);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [msg, setMsg] = useState('');

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setMsg('Ponle nombre');
    if (!copyUrl(url.trim())) return setMsg('Pega el enlace de un documento de Google Docs (docs.google.com/document/d/…)');
    const { error } = await supabase!.from('templates').insert({ subject_id: subjectId, name: name.trim(), url: url.trim() });
    if (error) return setMsg('No se guardó');
    setName('');
    setUrl('');
    setMsg('');
    reload();
  }
  async function remove(id: string) {
    if (window.confirm('¿Quitar esta plantilla? El documento en Google Docs no se borra.')) {
      await supabase!.from('templates').delete().eq('id', id);
      reload();
    }
  }

  return (
    <section className="card">
      <h2>Plantillas de Google Doc</h2>
      <p className="muted small">«Usar» abre una copia nueva para la tarea; la original no se toca.</p>
      <ul className="list list--flat">
        {list.map((t) => (
          <li key={t.id} className="list__row">
            <span className="list__name">{t.name}</span>
            <a className="small" href={copyUrl(t.url) ?? '#'} target="_blank" rel="noreferrer">Usar ↗</a>
            <button type="button" className="link-btn small" onClick={() => remove(t.id)}>Quitar</button>
          </li>
        ))}
      </ul>
      <form className="form__pair quiz__edit" onSubmit={add}>
        <input className="field" aria-label="Nombre de la plantilla" placeholder="Nombre (p. ej. Informe de laboratorio)" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="field" aria-label="Enlace de Google Docs" placeholder="https://docs.google.com/document/d/…" value={url} onChange={(e) => setUrl(e.target.value)} />
        <button className="btn btn--ghost">Agregar</button>
      </form>
      {msg && <p className="warn small" role="status">{msg}</p>}
    </section>
  );
}
