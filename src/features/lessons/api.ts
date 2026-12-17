import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export interface QuizItem {
  q: string;
  a: string;
}

export interface Lesson {
  id: string;
  subject_id: string;
  title: string;
  body: string;
  obsidian_url: string | null;
  quiz: QuizItem[];
  updated_at: string;
}

const COLUMNS = 'id, subject_id, title, body, obsidian_url, quiz, updated_at';

/** Lecciones de una materia (solo id y título para la lista). */
export function useSubjectLessons(subjectId: string | undefined) {
  const [lessons, setLessons] = useState<Pick<Lesson, 'id' | 'title'>[] | null>(null);
  useEffect(() => {
    if (!supabase || !subjectId) return;
    supabase
      .from('lessons')
      .select('id, title')
      .eq('subject_id', subjectId)
      .order('created_at')
      .then(({ data }) => setLessons(data ?? []));
  }, [subjectId]);
  return lessons;
}

export async function createLesson(subjectId: string): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.from('lessons').insert({ subject_id: subjectId, title: 'Lección nueva' }).select('id').single();
  return data?.id ?? null;
}

export function useLesson(id: string | undefined) {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase || !id) return;
    supabase
      .from('lessons')
      .select(COLUMNS)
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error }) => (error ? setError(error.message) : data ? setLesson(data as Lesson) : setError('No existe')));
  }, [id]);

  const save = useCallback(
    async (patch: Partial<Lesson>) => {
      if (!supabase || !id) return false;
      const row = { ...patch, updated_at: new Date().toISOString() };
      const { error } = await supabase.from('lessons').update(row).eq('id', id);
      if (error) setError(error.message);
      else setLesson((l) => (l ? { ...l, ...row } : l));
      return !error;
    },
    [id],
  );

  const remove = useCallback(async () => {
    if (!supabase || !id) return false;
    const { error } = await supabase.from('lessons').delete().eq('id', id);
    if (error) setError(error.message);
    return !error;
  }, [id]);

  return { lesson, error, save, remove };
}
