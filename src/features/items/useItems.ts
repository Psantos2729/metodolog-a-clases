import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Item } from './types';

const COLUMNS = 'id, subject_id, kind, title, due_at, plan_at, points_max, points_got, status, doc_url, notes, teacher, period';

// numeric llega como texto desde PostgREST.
const fromRow = (r: Item): Item => ({
  ...r,
  points_max: Number(r.points_max),
  points_got: r.points_got === null ? null : Number(r.points_got),
});

/** Todas las tareas y exámenes de la cuenta (uso personal: caben de una vez). */
export function useItems() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('items')
      .select(COLUMNS)
      .order('due_at', { ascending: true, nullsFirst: false })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setItems((data as Item[]).map(fromRow));
      });
  }, []);

  const add = useCallback(async (item: Partial<Item> & Pick<Item, 'subject_id' | 'title'>) => {
    if (!supabase) return null;
    const { data, error } = await supabase.from('items').insert(item).select(COLUMNS).single();
    if (error) {
      setError(error.message);
      return null;
    }
    const row = fromRow(data as Item);
    setItems((list) => [...(list ?? []), row]);
    return row;
  }, []);

  const update = useCallback(async (id: string, patch: Partial<Item>) => {
    if (!supabase) return false;
    const { error } = await supabase.from('items').update(patch).eq('id', id);
    if (error) setError(error.message);
    else setItems((list) => list?.map((i) => (i.id === id ? { ...i, ...patch } : i)) ?? null);
    return !error;
  }, []);

  const remove = useCallback(async (id: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('items').delete().eq('id', id);
    if (error) setError(error.message);
    else setItems((list) => list?.filter((i) => i.id !== id) ?? null);
    return !error;
  }, []);

  return { items, error, add, update, remove };
}
