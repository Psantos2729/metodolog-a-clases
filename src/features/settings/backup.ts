import { supabase } from '@/lib/supabase';

// Orden de restauración: primero lo que otras tablas referencian.
export const TABLES = ['subjects', 'lessons', 'items', 'templates', 'cards', 'exam_topics', 'boards', 'journal', 'settings'] as const;
type Data = Record<(typeof TABLES)[number], Record<string, unknown>[]>;
export interface Backup { app: 'metodologia'; version: 1; exported_at: string; data: Data }

const noUser = (r: Record<string, unknown>) => Object.fromEntries(Object.entries(r).filter(([k]) => k !== 'user_id'));

const db = () => {
  if (!supabase) throw new Error('Sin Supabase');
  return supabase;
};

/** Todas tus tablas sin user_id, para poder restaurarlas también en otra cuenta. */
export async function exportAll(): Promise<Backup> {
  const data = {} as Data;
  for (const t of TABLES) {
    const { data: rows, error } = await db().from(t).select('*');
    if (error) throw new Error(`${t}: ${error.message}`);
    data[t] = rows.map(noUser);
  }
  return { app: 'metodologia', version: 1, exported_at: new Date().toISOString(), data };
}

/** Revisa que el archivo sea un respaldo de esta app antes de tocar nada. */
export function parseBackup(json: unknown): Backup {
  const b = json as Backup;
  if (b?.app !== 'metodologia' || b.version !== 1 || typeof b.data !== 'object' || b.data === null)
    throw new Error('Este archivo no es un respaldo de Metodología.');
  for (const t of TABLES) if (!Array.isArray(b.data[t])) throw new Error(`Al respaldo le falta «${t}».`);
  return b;
}

/** Reemplaza todo por el respaldo: borra lo actual (las materias arrastran lo demás) y lo vuelve a insertar. */
export async function restoreAll(b: Backup) {
  const all = (q: ReturnType<ReturnType<typeof db>['from']>) => q.delete().not('user_id', 'is', null);
  for (const t of ['subjects', 'boards', 'journal', 'settings'] as const) {
    const { error } = await all(db().from(t));
    if (error) throw new Error(`${t}: ${error.message}`);
  }
  for (const t of TABLES) {
    const rows = b.data[t].map(noUser);
    for (let i = 0; i < rows.length; i += 500) {
      const { error } = await db().from(t).insert(rows.slice(i, i + 500));
      if (error) throw new Error(`${t}: ${error.message}`);
    }
  }
}

export function download(name: string, text: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  URL.revokeObjectURL(url);
}
