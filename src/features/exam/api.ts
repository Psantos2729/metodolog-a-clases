import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export interface Topic { id: string; title: string; created_at: string }

/** Temas (lecciones) de los exámenes dados, por id de examen. */
export function useTopics(itemIds: string[]) {
  const [topics, setTopics] = useState<Record<string, Topic[]> | null>(null);
  const key = itemIds.join(',');
  const load = useCallback(() => {
    if (!supabase) return;
    if (!key) return setTopics({});
    supabase
      .from('exam_topics')
      .select('item_id, lessons(id, title, created_at)')
      .in('item_id', key.split(','))
      .then(({ data }) => {
        const out: Record<string, Topic[]> = {};
        for (const r of (data ?? []) as unknown as { item_id: string; lessons: Topic }[]) (out[r.item_id] ??= []).push(r.lessons);
        // En el orden en que escribiste las lecciones, que suele ser el del curso.
        for (const list of Object.values(out)) list.sort((a, b) => a.created_at.localeCompare(b.created_at));
        setTopics(out);
      });
  }, [key]);
  useEffect(load, [load]);
  return { topics, reload: load };
}

export async function setTopic(itemId: string, lessonId: string, on: boolean) {
  if (!supabase) return false;
  const q = on
    ? supabase.from('exam_topics').insert({ item_id: itemId, lesson_id: lessonId })
    : supabase.from('exam_topics').delete().eq('item_id', itemId).eq('lesson_id', lessonId);
  return !(await q).error;
}
