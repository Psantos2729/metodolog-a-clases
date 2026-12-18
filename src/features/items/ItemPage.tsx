import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { WEIGHT } from '@/features/grades/grade';
import { usePeriods } from '@/features/periods/api';
import { COUNT, itemPeriod, periodOf } from '@/features/periods/periods';
import { useSubjects } from '@/features/subjects/useSubjects';
import { StartButtons } from '@/features/templates/Templates';
import { ExamTopics } from '@/features/exam/ExamTopics';
import { BeforeExam } from '@/features/exam/BeforeExam';
import { daysUntil, fromLocalInput, toLocalInput } from './dates';
import { Simulator } from './Simulator';
import { STATUS_LABEL, type Item, type ItemStatus } from './types';
import { useItems } from './useItems';

/** Campo de texto que guarda al salir; parse devuelve el valor o un mensaje de error. */
function Field(props: {
  label: string;
  value: string;
  type?: string;
  multiline?: boolean;
  parse: (v: string) => { ok: Partial<Item> } | { err: string };
  save: (patch: Partial<Item>) => Promise<boolean>;
}) {
  const [v, setV] = useState(props.value);
  const [msg, setMsg] = useState('');
  async function blur() {
    if (v === props.value) return;
    const r = props.parse(v.trim());
    setMsg('err' in r ? r.err : (await props.save(r.ok)) ? 'Guardado' : 'No se guardó');
  }
  const common = { className: 'field', value: v, onBlur: blur, 'aria-label': props.label };
  return (
    <label className="form__field">
      <span className="muted small">{props.label} <span role="status">{msg}</span></span>
      {props.multiline
        ? <textarea {...common} rows={5} onChange={(e) => setV(e.target.value)} />
        : <input {...common} type={props.type ?? 'text'} onChange={(e) => setV(e.target.value)} />}
    </label>
  );
}

const num = (key: 'points_max' | 'points_got', max: number, optional: boolean) => (v: string) => {
  if (v === '' && optional) return { ok: { [key]: null } };
  const n = Number(v.replace(',', '.'));
  return n >= 0 && n <= max ? { ok: { [key]: n } } : { err: `Entre 0 y ${max}` };
};

function Select({ label, value, children, onChange }: { label: string; value: string; children: ReactNode; onChange: (v: string) => void }) {
  return (
    <label className="form__field">
      <span className="muted small">{label}</span>
      <select className="field" value={value} onChange={(e) => onChange(e.target.value)}>{children}</select>
    </label>
  );
}

export function ItemPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { subjects } = useSubjects();
  const { items, error, update, remove } = useItems();
  const { periods } = usePeriods();
  const item = items?.find((i) => i.id === id);
  if (error) return <p className="warn">{error}</p>;
  if (!items || !subjects || !periods) return <p className="muted">Cargando…</p>;
  if (!item) return <p>No existe. <Link to="/tareas">Volver a Tareas</Link></p>;

  const subject = subjects.find((s) => s.id === item.subject_id);
  const save = (patch: Partial<Item>) => update(item.id, patch);
  const n = itemPeriod(item, periods);
  // «Si sacas…» y los puntos por asignar se cuentan dentro del mismo informe (cada uno vale 100).
  const siblings = items.filter((i) => i.subject_id === item.subject_id && itemPeriod(i, periods) === n);
  const auto = periodOf(item.due_at, periods);
  const free = WEIGHT[item.kind] - siblings.filter((i) => i.kind === item.kind).reduce((n, i) => n + i.points_max, 0);

  async function del() {
    if (window.confirm(`¿Borrar «${item!.title}»? No se puede deshacer.`) && (await remove(item!.id))) navigate('/tareas');
  }

  return (
    <>
      <header className="page-head">
        <Link to="/tareas" className="muted small">← Tareas</Link>
        <h1>{item.title}</h1>
        {subject && <Link to={`/materias/${subject.id}`} className="muted">{subject.name}</Link>}
      </header>
      <div className="split">
        <form className="card form" onSubmit={(e) => e.preventDefault()}>
          <Field label="Título" value={item.title} parse={(v) => (v ? { ok: { title: v } } : { err: 'Escribe un título' })} save={save} />
          <div className="form__pair">
            <Select label="Materia" value={item.subject_id} onChange={(v) => save({ subject_id: v })}>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
            <Select label="Tipo" value={item.kind} onChange={(v) => save({ kind: v as Item['kind'], teacher: false })}>
              <option value="tarea">Tarea</option>
              <option value="examen">Examen</option>
            </Select>
          </div>
          {periods.length > 0 && (
            <Select label="Informe" value={String(item.period ?? '')} onChange={(v) => save({ period: v ? Number(v) : null })}>
              <option value="">{auto ? `Según la fecha (informe ${auto})` : 'Sin informe'}</option>
              {Array.from({ length: COUNT }, (_, k) => <option key={k} value={k + 1}>Informe {k + 1}</option>)}
            </Select>
          )}
          {item.kind === 'tarea' && (
            <label className="check">
              <input type="checkbox" checked={item.teacher} onChange={(e) => save({ teacher: e.target.checked })} />
              <span>La pone el profesor (apreciativa, actitudinal…): sin fecha ni entrega</span>
            </label>
          )}
          {!item.teacher && <div className="form__pair">
            <Field label="Entrega" type="datetime-local" value={toLocalInput(item.due_at)} parse={(v) => ({ ok: { due_at: fromLocalInput(v) } })} save={save} />
            <Field label="La hago el" type="datetime-local" value={toLocalInput(item.plan_at)} parse={(v) => ({ ok: { plan_at: fromLocalInput(v) } })} save={save} />
          </div>}
          <div className="form__pair">
            <Field label="Vale (sobre 100 de la materia)" value={String(item.points_max)} parse={num('points_max', 100, false)} save={save} />
            <Field
              key={item.points_max}
              label="Obtuve"
              value={item.points_got === null ? '' : String(item.points_got)}
              parse={num('points_got', item.points_max, true)}
              save={save}
            />
          </div>
          {item.points_max === 0 && (
            <p className="small warn">Sin valor todavía. {free > 0 ? `Quedan ${free} de ${WEIGHT[item.kind]} por asignar en ${item.kind === 'examen' ? 'exámenes' : 'tareas'}.` : ''}</p>
          )}
          {!item.teacher && <Select label="Estado" value={item.status} onChange={(v) => save({ status: v as ItemStatus })}>
            {Object.entries(STATUS_LABEL).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </Select>}
          {!item.teacher && <><Field
            label="Documento (enlace https)"
            value={item.doc_url ?? ''}
            parse={(v) => (v === '' ? { ok: { doc_url: null } } : v.startsWith('https://') ? { ok: { doc_url: v } } : { err: 'Debe empezar con https://' })}
            save={save}
          />
          {!item.doc_url && <StartButtons subjectId={item.subject_id} />}
          {item.doc_url && <a href={item.doc_url} target="_blank" rel="noreferrer" className="small">Abrir documento ↗</a>}</>}
          <Field label="Notas" multiline value={item.notes} parse={(v) => (v.length <= 5000 ? { ok: { notes: v } } : { err: 'Máximo 5000 letras' })} save={save} />
          <button type="button" className="btn btn--risk" onClick={del}>Borrar</button>
        </form>
        <div className="form">
          {item.kind === 'examen' && item.points_got === null && item.due_at && [0, 1].includes(daysUntil(item.due_at)) && <BeforeExam />}
          {item.kind === 'examen' && <ExamTopics item={item} />}
          {item.points_got === null && item.points_max > 0 && subject && (
            <Simulator item={item} siblings={siblings} goal={subject.goal} />
          )}
        </div>
      </div>
    </>
  );
}
