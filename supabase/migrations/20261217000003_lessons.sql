-- Lecciones: apuntes en markdown con fórmulas, enlace a Obsidian y autoexamen.
-- quiz es una lista de {"q": pregunta, "a": respuesta} escrita por el alumno.
create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  title text not null check (length(title) between 1 and 200),
  body text not null default '' check (length(body) <= 100000),
  obsidian_url text check (obsidian_url ~ '^obsidian://'),
  quiz jsonb not null default '[]' check (jsonb_typeof(quiz) = 'array' and jsonb_array_length(quiz) <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index lessons_user_subject on public.lessons (user_id, subject_id);

alter table public.lessons enable row level security;

create policy "solo el dueño" on public.lessons
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.subjects s where s.id = subject_id and s.user_id = auth.uid())
  );

grant select, insert, update, delete on public.lessons to authenticated;
