import { useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { useItems } from '@/features/items/useItems';
import { buildIcs } from '@/features/moodle/ics';
import { MoodleSection } from '@/features/moodle/MoodleSection';
import { PeriodsSection } from '@/features/periods/PeriodsSection';
import { ObsidianSection } from '@/features/obsidian/ObsidianSection';
import { useSubjects } from '@/features/subjects/useSubjects';
import { download, exportAll, parseBackup, restoreAll } from './backup';

const today = () => new Date().toISOString().slice(0, 10);

export function SettingsPage() {
  const { signOut } = useAuth();
  const { items } = useItems();
  const { subjects } = useSubjects();
  const [msg, setMsg] = useState('');

  function exportCalendar() {
    const name = new Map(subjects?.map((s) => [s.id, s.name]) ?? []);
    const pending = (items ?? []).filter((i) => i.due_at && i.status !== 'entregada' && i.points_got === null);
    const ics = buildIcs(pending.map((i) => ({
      uid: `${i.id}@metodologia`,
      title: `${name.get(i.subject_id) ?? ''}: ${i.title}${i.kind === 'examen' ? ' (examen)' : ''}`,
      due: new Date(i.due_at!),
    })));
    download(`entregas-${today()}.ics`, ics, 'text/calendar');
    setMsg(`Se descargaron ${pending.length} entregas pendientes.`);
  }

  async function backup() {
    download(`metodologia-respaldo-${today()}.json`, JSON.stringify(await exportAll()), 'application/json');
  }

  async function restore(file: File) {
    try {
      const b = parseBackup(JSON.parse(await file.text()));
      if (!window.confirm(`Esto reemplaza TODO lo que tienes por el respaldo del ${b.exported_at.slice(0, 10)}. Antes se descarga un respaldo de lo actual. ¿Seguir?`)) return;
      setMsg('Guardando una copia de lo actual…');
      await backup();
      setMsg('Restaurando…');
      await restoreAll(b);
      setMsg('Respaldo restaurado. Recarga la página para verlo.');
    } catch (e) {
      setMsg(`No se restauró: ${(e as Error).message}`);
    }
  }

  return (
    <>
      <header className="page-head"><h1>Ajustes</h1></header>
      <PeriodsSection />
      <MoodleSection />
      <ObsidianSection />
      <section className="card form">
        <h2>Calendario del teléfono</h2>
        <p className="muted small">
          Descarga un .ics con tus entregas y exámenes pendientes, con aviso 18 horas antes. Ábrelo en el teléfono o impórtalo en
          Google Calendar (Configuración → Importar). Si lo vuelves a importar, se actualizan las mismas entregas.
        </p>
        <button type="button" className="btn btn--acc" onClick={exportCalendar} disabled={!items}>Descargar .ics</button>
      </section>
      <section className="card form">
        <h2>Respaldo</h2>
        <p className="muted small">Tus datos ya viven en Supabase; esto es una copia extra en un archivo JSON que puedes guardar donde quieras.</p>
        <div className="tools">
          <button type="button" className="btn btn--ghost" onClick={() => backup().catch((e: Error) => setMsg(e.message))}>Descargar respaldo</button>
          <label className="btn btn--ghost file-btn">
            Restaurar desde archivo…
            <input type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void restore(f); e.target.value = ''; }} />
          </label>
        </div>
      </section>
      {msg && <p className="small" role="status">{msg}</p>}
      <button type="button" className="btn btn--risk" onClick={signOut}>Salir de la cuenta</button>
    </>
  );
}
