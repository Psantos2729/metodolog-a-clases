import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { parseIcs } from './ics';
import { planImport, type Unmatched } from './plan';

export interface Settings { moodle_url: string | null; moodle_map: Record<string, string>; moodle_synced_at: string | null }
export interface ImportResult { added: number; moved: number; unmatched: Unmatched[] }

const db = () => {
  if (!supabase) throw new Error('Sin Supabase');
  return supabase;
};

export async function loadSettings(): Promise<Settings> {
  const { data, error } = await db().from('settings').select('moodle_url, moodle_map, moodle_synced_at').maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Settings | null) ?? { moodle_url: null, moodle_map: {}, moodle_synced_at: null };
}

export async function saveSettings(patch: Partial<Settings>) {
  const { error } = await db().from('settings').upsert(patch, { onConflict: 'user_id' });
  if (error) throw new Error(error.message);
}

/** Importa un .ics de Moodle: agrega tareas nuevas y mueve fechas, sin tocar lo que editaste. */
export async function importIcs(text: string): Promise<ImportResult> {
  const [settings, subjects, existing] = await Promise.all([
    loadSettings(),
    db().from('subjects').select('id, name'),
    db().from('items').select('id, moodle_uid, due_at').not('moodle_uid', 'is', null),
  ]);
  if (subjects.error || existing.error) throw new Error((subjects.error ?? existing.error)!.message);
  const plan = planImport(parseIcs(text), subjects.data, settings.moodle_map, existing.data);
  if (plan.insert.length) {
    const { error } = await db().from('items').insert(plan.insert);
    if (error) throw new Error(error.message);
  }
  for (const u of plan.update) await db().from('items').update({ due_at: u.due_at }).eq('id', u.id);
  return { added: plan.insert.length, moved: plan.update.length, unmatched: plan.unmatched };
}

/** Trae el .ics desde el enlace guardado a través de la función de Supabase (el navegador no puede por CORS). */
export async function syncFromUrl(): Promise<ImportResult> {
  const { data, error } = await db().functions.invoke('moodle-ics', { method: 'GET' });
  if (error) throw new Error('No se pudo leer el calendario de Moodle. Revisa el enlace y que la función moodle-ics esté publicada.');
  const result = await importIcs(typeof data === 'string' ? data : await new Response(data as BodyInit).text());
  await saveSettings({ moodle_synced_at: new Date().toISOString() });
  return result;
}

const EVERY = 12 * 3600_000;

/** Al abrir la app: si hay enlace de Moodle y pasaron 12 h, actualiza en silencio. */
export function useMoodleAutoSync() {
  useEffect(() => {
    if (!supabase) return;
    loadSettings()
      .then((s) => {
        const old = !s.moodle_synced_at || Date.now() - new Date(s.moodle_synced_at).getTime() > EVERY;
        if (s.moodle_url && old) return syncFromUrl();
      })
      .catch(() => undefined); // sin conexión o sin función: se intenta la próxima vez
  }, []);
}
