import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { DEFAULT_SUBJECTS, type Subject } from './defaults';

const COLUMNS = 'id, name, kind, color, goal, position';

/** Materias de la cuenta; la primera vez crea las 13 por defecto. */
export function useSubjects() {
  const [subjects, setSubjects] = useState<Subject[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    const db = supabase;
    (async () => {
      let { data, error } = await db.from('subjects').select(COLUMNS).order('position');
      if (!error && data?.length === 0) {
        // ignoreDuplicates: si dos pestañas abren a la vez, la segunda no duplica.
        await db.from('subjects').upsert(DEFAULT_SUBJECTS, { onConflict: 'user_id,name', ignoreDuplicates: true });
        ({ data, error } = await db.from('subjects').select(COLUMNS).order('position'));
      }
      if (error) setError(error.message);
      else setSubjects((data ?? []).map((s) => ({ ...s, goal: Number(s.goal) })));
    })();
  }, []);

  const setGoal = useCallback(async (id: string, goal: number) => {
    if (!supabase || !(goal >= 0 && goal <= 100)) return false;
    setSubjects((list) => list?.map((s) => (s.id === id ? { ...s, goal } : s)) ?? null);
    const { error } = await supabase.from('subjects').update({ goal }).eq('id', id);
    if (error) setError(error.message);
    return !error;
  }, []);

  return { subjects, error, setGoal };
}
