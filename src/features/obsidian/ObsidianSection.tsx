import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { download } from '@/features/settings/backup';
import { buildVault, ROOT, type VaultData } from './vault';
import { canPickFolder, pickFolder, savedFolder, writeVault } from './folder';
import { makeZip } from './zip';

async function load(): Promise<Map<string, string>> {
  const db = supabase!;
  const [s, l, i, b, st] = await Promise.all([
    db.from('subjects').select('id, name, goal').order('position'),
    db.from('lessons').select('id, subject_id, title, body, quiz, created_at'),
    db.from('items').select('id, subject_id, kind, title, due_at, plan_at, points_max, points_got, status, doc_url, notes, teacher, period'),
    db.from('boards').select('key, scene'),
    db.from('settings').select('periods').maybeSingle(),
  ]);
  const err = s.error ?? l.error ?? i.error ?? b.error ?? st.error;
  if (err) throw new Error(err.message);
  const items = (i.data as VaultData['items']).map((x) => ({ ...x, points_max: Number(x.points_max), points_got: x.points_got === null ? null : Number(x.points_got) }));
  return buildVault({ subjects: s.data, lessons: l.data, items, boards: b.data, periods: st.data?.periods ?? [] } as VaultData);
}

/** En Ajustes: copia lecciones, pizarras y notas a tu bóveda de Obsidian, ordenadas por materia e informe. */
export function ObsidianSection() {
  const [folder, setFolder] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const picker = canPickFolder();
  useEffect(() => { void savedFolder().then((d) => setFolder(d?.name ?? null)); }, []);

  async function sync(choose: boolean) {
    try {
      const dir = (!choose && (await savedFolder())) || (await pickFolder());
      setFolder(dir.name);
      setMsg('Sincronizando…');
      const r = await writeVault(dir, await load());
      setMsg(`Listo: ${r.written} archivos en ${dir.name}/${ROOT}${r.removed ? `, ${r.removed} viejos borrados` : ''}.`);
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setMsg(`No se sincronizó: ${(e as Error).message}`);
    }
  }

  async function zip() {
    try {
      download(`${ROOT}.zip`, makeZip(await load()), 'application/zip');
    } catch (e) {
      setMsg(`No se descargó: ${(e as Error).message}`);
    }
  }

  return (
    <section className="card form">
      <h2>Obsidian</h2>
      <p className="muted small">
        Copia tus lecciones (con su pizarra), tareas y notas a una carpeta «{ROOT}» dentro de tu bóveda, ordenada por materia e informe.
        La página manda: al sincronizar se reemplazan los archivos que ella creó; tus notas propias no se tocan.
      </p>
      <div className="tools">
        {picker && <button type="button" className="btn btn--acc" onClick={() => sync(!folder)}>{folder ? `Sincronizar con ${folder}` : 'Elegir bóveda y sincronizar'}</button>}
        {picker && folder && <button type="button" className="btn btn--ghost" onClick={() => sync(true)}>Cambiar carpeta</button>}
        <button type="button" className={picker ? 'btn btn--ghost' : 'btn btn--acc'} onClick={zip}>Descargar .zip</button>
      </div>
      {!picker && <p className="muted small">Este navegador no puede escribir en carpetas: descarga el .zip y descomprímelo dentro de tu bóveda. En la compu, Chrome o Edge lo hacen con un clic.</p>}
      {msg && <p className="small" role="status">{msg}</p>}
    </section>
  );
}
