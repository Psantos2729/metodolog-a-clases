-- Pizarras: una escena de trazos ({h, shapes}) por clave «leccion:<id>», «materia:<id>» o «libre».
-- lesson_id y subject_id salen de la clave: sirven para el nombre en la lista y para borrar en cascada.
create table public.boards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key text not null check (key ~ '^(libre|leccion:[0-9a-f-]{36}|materia:[0-9a-f-]{36})$'),
  lesson_id uuid references public.lessons (id) on delete cascade,
  subject_id uuid references public.subjects (id) on delete cascade,
  scene jsonb not null check (jsonb_typeof(scene) = 'object' and pg_column_size(scene) < 2000000),
  updated_at timestamptz not null default now(),
  unique (user_id, key)
);

alter table public.boards enable row level security;

create policy "solo el dueño" on public.boards
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and (lesson_id is null or exists (select 1 from public.lessons l where l.id = lesson_id and l.user_id = auth.uid()))
    and (subject_id is null or exists (select 1 from public.subjects s where s.id = subject_id and s.user_id = auth.uid()))
  );

grant select, insert, update, delete on public.boards to authenticated;
