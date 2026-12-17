// Pizarras en Supabase (tabla boards) como escenas de trazos ({h, shapes}), una por clave:
// «leccion:<id>», «materia:<id>» o «libre». Las ventanas abiertas se avisan por BroadcastChannel.
import { supabase } from '@/lib/supabase';
import type { Scene } from './scene';
import { parseKey } from './target';

export interface KV<V> {
  get(k: string): Promise<V | undefined>;
  set(k: string, v: V): Promise<void>;
  del(k: string): Promise<void>;
}

const db = () => {
  if (!supabase) throw new Error('Sin Supabase');
  return supabase;
};
const ok = <T>({ data, error }: { data: T; error: { message: string } | null }) => {
  if (error) throw new Error(error.message);
  return data;
};

// Los guardados van en fila: si dos trazos salen seguidos, el último no lo pisa el anterior.
let queue: Promise<unknown> = Promise.resolve();

const kv: KV<Scene> = {
  get: async (k) => (ok(await db().from('boards').select('scene').eq('key', k).maybeSingle()) as { scene: Scene } | null)?.scene,
  set: (k, scene) => {
    const { lesson_id = null, subject_id = null } = parseKey(k);
    const row = { key: k, scene, lesson_id, subject_id, updated_at: new Date().toISOString() };
    const run = queue.then(async () => void ok(await db().from('boards').upsert(row, { onConflict: 'user_id,key' })));
    queue = run.catch(() => undefined);
    return run;
  },
  del: async (k) => void ok(await db().from('boards').delete().eq('key', k)),
};
export const boardStore = () => kv;

/** Canal entre ventanas: avisa qué pizarra cambió. Uno solo por ventana: lo que manda no le llega a sí mismo. */
let channel: BroadcastChannel | null = null;
export const boardChannel = () => (channel ??= new BroadcastChannel('pizarras'));

export interface BoardRow {
  key: string;
  scene: Scene;
  updated_at: string;
  lessons: { title: string } | null;
  subjects: { name: string } | null;
}

/** Todas tus pizarras con el nombre de su lección o materia, la más reciente primero. */
export async function listBoards(): Promise<BoardRow[]> {
  const data = ok(await db().from('boards').select('key, scene, updated_at, lessons(title), subjects(name)').order('updated_at', { ascending: false }));
  return data as unknown as BoardRow[];
}

/** Título de la pizarra para su ventana propia. */
export async function boardTitle(k: string): Promise<string> {
  const { lesson_id, subject_id } = parseKey(k);
  if (lesson_id) return (await db().from('lessons').select('title').eq('id', lesson_id).maybeSingle()).data?.title ?? 'Lección';
  if (subject_id) return (await db().from('subjects').select('name').eq('id', subject_id).maybeSingle()).data?.name ?? 'Materia';
  return 'Pizarra libre';
}
