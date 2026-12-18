// Función de Supabase «moodle-ics»: trae el calendario .ics del enlace de Moodle guardado en
// tus ajustes y lo devuelve al navegador, que no puede pedirlo directo por CORS.
// Usa tu sesión (RLS): solo lee tu propio enlace, y solo acepta enlaces de exportar calendario.
import { createClient } from 'jsr:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const MAX = 2_000_000;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const fail = (status: number, msg: string) => new Response(msg, { status, headers: CORS });

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  });
  const { data, error } = await db.from('settings').select('moodle_url').maybeSingle();
  if (error) return fail(401, 'Sin sesión');
  if (!data?.moodle_url) return fail(400, 'No hay enlace de Moodle en tus ajustes');

  const url = new URL(data.moodle_url);
  if (url.protocol !== 'https:' || !url.pathname.endsWith('/calendar/export_execute.php')) return fail(400, 'Enlace no válido');

  const res = await fetch(url, { redirect: 'follow' });
  const text = await res.text();
  if (!res.ok || !text.includes('BEGIN:VCALENDAR') || text.length > MAX) return fail(502, 'Moodle no devolvió un calendario');
  return new Response(text, { headers: { ...CORS, 'Content-Type': 'text/calendar; charset=utf-8' } });
});
