import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Period } from './periods';

/** Las fechas de los informes (en settings.periods); [] mientras no las configures. */
export function usePeriods() {
  const [periods, setPeriods] = useState<Period[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.from('settings').select('periods').maybeSingle()
      .then(({ data, error }) => (error ? setError(error.message) : setPeriods((data?.periods as Period[] | undefined) ?? [])));
  }, []);

  const save = useCallback(async (next: Period[]) => {
    if (!supabase) return false;
    const { error } = await supabase.from('settings').upsert({ periods: next }, { onConflict: 'user_id' });
    if (error) setError(error.message);
    else setPeriods(next);
    return !error;
  }, []);

  return { periods, error, save };
}
