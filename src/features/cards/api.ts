import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { extractCards } from './extract';

export interface ReviewCard {
  id: string;
  subject_id: string;
  front: string;
  back: string;
  fsrs: unknown;
  due: string;
}

/** Tarjetas que tocan hoy (todas o de una materia). */
export function useDueCards(subjectId: string | null) {
  const [cards, setCards] = useState<ReviewCard[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!supabase) return;
    let q = supabase.from('cards').select('id, subject_id, front, back, fsrs, due').lte('due', new Date().toISOString());
    if (subjectId) q = q.eq('subject_id', subjectId);
    q.order('due').limit(300).then(({ data, error }) => (error ? setError(error.message) : setCards(data as ReviewCard[])));
  }, [subjectId]);
  return { cards, error };
}

/** Cuántas tocan hoy y cuántas hay en total (opcionalmente de una materia). */
export function useCardCounts(subjectId?: string, refresh = 0) {
  const [counts, setCounts] = useState<{ due: number; total: number } | null>(null);
  useEffect(() => {
    if (!supabase) return;
    const db = supabase;
    const base = () => {
      const q = db.from('cards').select('id', { count: 'exact', head: true });
      return subjectId ? q.eq('subject_id', subjectId) : q;
    };
    Promise.all([base().lte('due', new Date().toISOString()), base()]).then(([d, t]) =>
      setCounts({ due: d.count ?? 0, total: t.count ?? 0 }),
    );
  }, [subjectId, refresh]);
  return counts;
}

export async function saveReview(id: string, fsrs: unknown, due: string) {
  if (!supabase) return false;
  const { error } = await supabase.from('cards').update({ fsrs, due }).eq('id', id);
  return !error;
}

export async function addCard(subjectId: string, front: string, back: string) {
  if (!supabase) return false;
  const { error } = await supabase.from('cards').insert({ subject_id: subjectId, front, back });
  return !error;
}

/**
 * Deja las tarjetas de la lección igual a sus líneas con :: y {{ }}: crea las nuevas,
 * actualiza el reverso de las que siguen (sin tocar su avance) y borra las que ya no están.
 */
export async function syncLessonCards(lessonId: string, subjectId: string, body: string): Promise<number | null> {
  if (!supabase) return null;
  const cards = extractCards(body);
  const keys = new Set(cards.map((c) => c.key));
  const { data, error } = await supabase.from('cards').select('id, key').eq('lesson_id', lessonId);
  if (error) return null;
  const gone = data.filter((c) => !keys.has(c.key)).map((c) => c.id);
  if (gone.length && (await supabase.from('cards').delete().in('id', gone)).error) return null;
  if (cards.length) {
    const rows = cards.map((c) => ({ ...c, lesson_id: lessonId, subject_id: subjectId }));
    if ((await supabase.from('cards').upsert(rows, { onConflict: 'user_id,lesson_id,key' })).error) return null;
  }
  return cards.length;
}
