-- Tarjetas de repaso. Las que salen de una lección (líneas con :: o {{ }}) llevan lesson_id y
-- key = su frente, para actualizarlas sin perder el avance; las hechas a mano no tienen lección.
-- fsrs guarda el estado de ts-fsrs (null = nueva); due se copia aparte para buscar las del día.
create table public.cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  lesson_id uuid references public.lessons (id) on delete cascade,
  key text,
  front text not null check (length(front) between 1 and 2000),
  back text not null default '' check (length(back) <= 4000),
  fsrs jsonb,
  due timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, lesson_id, key)
);

create index cards_user_due on public.cards (user_id, due);

alter table public.cards enable row level security;

create policy "solo el dueño" on public.cards
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.subjects s where s.id = subject_id and s.user_id = auth.uid())
    and (lesson_id is null or exists (select 1 from public.lessons l where l.id = lesson_id and l.user_id = auth.uid()))
  );

grant select, insert, update, delete on public.cards to authenticated;
