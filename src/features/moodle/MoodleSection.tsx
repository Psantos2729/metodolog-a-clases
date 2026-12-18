import { useEffect, useState } from 'react';
import { useSubjects } from '@/features/subjects/useSubjects';
import { importIcs, loadSettings, saveSettings, syncFromUrl, type ImportResult, type Settings } from './api';

const URL_OK = /^https:\/\/[^/]+\/calendar\/export_execute\.php\?/;

/** Ajustes de Moodle: enlace del calendario, importar un archivo o texto, y a qué materia va cada curso. */
export function MoodleSection() {
  const { subjects } = useSubjects();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [url, setUrl] = useState('');
  const [paste, setPaste] = useState('');
  const [last, setLast] = useState<{ text: string; result: ImportResult } | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadSettings().then((s) => (setSettings(s), setUrl(s.moodle_url ?? '')), (e: Error) => setMsg(e.message));
  }, []);

  async function run(job: () => Promise<{ text: string; result: ImportResult }>) {
    setBusy(true);
    try {
      const r = await job();
      setLast(r);
      setMsg(`Listo: ${r.result.added} nuevas, ${r.result.moved} con fecha nueva.`);
    } catch (e) {
      setMsg((e as Error).message);
    }
    setBusy(false);
  }
  const fromText = (text: string) => run(async () => ({ text, result: await importIcs(text) }));

  async function saveUrl() {
    const v = url.trim();
    if (v && !URL_OK.test(v)) return setMsg('El enlace debe ser el de exportar calendario de Moodle (…/calendar/export_execute.php?…).');
    await saveSettings({ moodle_url: v || null }).then(() => setMsg('Enlace guardado.'), (e: Error) => setMsg(e.message));
    if (v) run(async () => ({ text: '', result: await syncFromUrl() }));
  }

  async function assign(code: string, subjectId: string) {
    const map = { ...(settings?.moodle_map ?? {}), [code]: subjectId };
    await saveSettings({ moodle_map: map });
    setSettings((s) => s && { ...s, moodle_map: map });
    if (last?.text) fromText(last.text);
    else run(async () => ({ text: '', result: await syncFromUrl() }));
  }

  const normal = subjects?.filter((s) => s.kind !== 'registro') ?? [];
  return (
    <section className="card form">
      <h2>Moodle</h2>
      <p className="muted small">
        En Moodle: Calendario → Exportar calendario → «Todos los eventos» y «Eventos recientes y próximos» → Obtener URL del calendario.
        Con el enlace se actualiza solo cada vez que abres la app (como mucho cada 12 h).
      </p>
      <label className="form__field">
        <span className="muted small">Enlace del calendario</span>
        <span className="quick__row">
          <input className="field" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…/calendar/export_execute.php?userid=…" />
          <button type="button" className="btn btn--acc" disabled={busy} onClick={saveUrl}>Guardar y actualizar</button>
        </span>
      </label>
      {settings?.moodle_synced_at && <p className="muted small">Última actualización: {new Date(settings.moodle_synced_at).toLocaleString('es-GT')}</p>}
      <label className="form__field">
        <span className="muted small">…o importa un archivo .ics</span>
        <input type="file" accept=".ics,text/calendar" disabled={busy} onChange={async (e) => { const f = e.target.files?.[0]; if (f) fromText(await f.text()); e.target.value = ''; }} />
      </label>
      <label className="form__field">
        <span className="muted small">…o pega el texto del .ics</span>
        <textarea className="field mono" rows={3} value={paste} onChange={(e) => setPaste(e.target.value)} />
      </label>
      <button type="button" className="btn btn--ghost" disabled={busy || !paste.includes('BEGIN:VEVENT')} onClick={() => fromText(paste)}>Importar texto</button>
      {msg && <p className="small" role="status">{msg}</p>}
      {last && last.result.unmatched.length > 0 && (
        <div className="form">
          <p className="small"><strong>¿A qué materia va cada curso?</strong> Se recuerda para la próxima vez.</p>
          {last.result.unmatched.map((u) => (
            <label key={u.code} className="sim__row small">
              <span className="list__name">{u.code}{u.name && ` · ${u.name}`} <span className="muted">({u.count})</span></span>
              <select className="field filter" defaultValue="" onChange={(e) => e.target.value && assign(u.code, e.target.value)}>
                <option value="">Elegir materia…</option>
                {normal.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
          ))}
        </div>
      )}
    </section>
  );
}
