-- Tareas y exámenes. points_max es lo que vale en la nota final de la materia
-- (los exámenes de una materia suman 60 y las tareas 40).
create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  kind text not null default 'tarea' check (kind in ('tarea', 'examen')),
  title text not null check (length(title) between 1 and 200),
  due_at timestamptz,
  plan_at timestamptz, -- «la hago el…»
  points_max numeric(5, 2) not null default 0 check (points_max between 0 and 100),
  points_got numeric(5, 2) check (points_got between 0 and points_max),
  status text not null default 'pendiente' check (status in ('pendiente', 'en_progreso', 'entregada')),
  doc_url text check (doc_url ~ '^https://'),
  notes text not null default '' check (length(notes) <= 5000),
  moodle_uid text, -- para no duplicar al importar de Moodle (PR 7)
  created_at timestamptz not null default now(),
  unique (user_id, moodle_uid)
);

create index items_user_due on public.items (user_id, due_at);

alter table public.items enable row level security;

-- La materia también tiene que ser del dueño: nadie cuelga tareas en materias ajenas.
create policy "solo el dueño" on public.items
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.subjects s where s.id = subject_id and s.user_id = auth.uid())
  );

grant select, insert, update, delete on public.items to authenticated;
