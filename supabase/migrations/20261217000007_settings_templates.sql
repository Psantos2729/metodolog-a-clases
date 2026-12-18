-- Ajustes de la cuenta (enlace del calendario de Moodle y a qué materia va cada curso)
-- y plantillas de Google Doc por materia.
create table public.settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  moodle_url text check (moodle_url ~ '^https://[^/]+/calendar/export_execute\.php\?'),
  moodle_map jsonb not null default '{}' check (jsonb_typeof(moodle_map) = 'object'),
  moodle_synced_at timestamptz
);

alter table public.settings enable row level security;
create policy "solo el dueño" on public.settings
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.settings to authenticated;

create table public.templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  name text not null check (length(name) between 1 and 100),
  url text not null check (url ~ '^https://docs\.google\.com/document/d/[A-Za-z0-9_-]+'),
  created_at timestamptz not null default now()
);

alter table public.templates enable row level security;
create policy "solo el dueño" on public.templates
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.subjects s where s.id = subject_id and s.user_id = auth.uid())
  );
grant select, insert, update, delete on public.templates to authenticated;
