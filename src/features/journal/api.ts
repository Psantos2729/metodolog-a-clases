import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export interface Entry {
  day: string;
  studied: string;
  mood: number | null;
  tomorrow: string;
  minutes: number | null;
  week_good: string;
  week_bad: string;
  week_plan: string;
}

export const MOODS = ['😣', '😕', '😐', '🙂', '😄'];

export const emptyEntry = (day: string): Entry => ({
  day, studied: '', mood: null, tomorrow: '', minutes: null, week_good: '', week_bad: '', week_plan: '',
});

/** Los últimos `days` días de bitácora, el más reciente primero, y guardar uno. */
export function useJournal(since: string) {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('journal')
      .select('day, studied, mood, tomorrow, minutes, week_good, week_bad, week_plan')
      .gte('day', since)
      .order('day', { ascending: false })
      .then(({ data, error }) => (error ? setError(error.message) : setEntries(data as Entry[])));
  }, [since]);

  const save = useCallback(async (day: string, patch: Partial<Entry>) => {
    if (!supabase) return false;
    const { error } = await supabase
      .from('journal')
      .upsert({ day, ...patch, updated_at: new Date().toISOString() }, { onConflict: 'user_id,day' });
    if (error) {
      setError(error.message);
      return false;
    }
    setEntries((list) => {
      const old = list?.find((e) => e.day === day) ?? emptyEntry(day);
      return [{ ...old, ...patch }, ...(list ?? []).filter((e) => e.day !== day)].sort((a, b) => b.day.localeCompare(a.day));
    });
    return true;
  }, []);

  return { entries, error, save };
}
