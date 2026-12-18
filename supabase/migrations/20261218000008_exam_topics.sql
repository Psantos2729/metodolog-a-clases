-- Modo examen: qué lecciones entran en cada examen (para el plan de repaso de los días previos).
create table public.exam_topics (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id uuid not null references public.items (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  primary key (item_id, lesson_id)
);

alter table public.exam_topics enable row level security;

create policy "solo el dueño" on public.exam_topics
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.items i where i.id = item_id and i.user_id = auth.uid() and i.kind = 'examen')
    and exists (select 1 from public.lessons l where l.id = lesson_id and l.user_id = auth.uid())
  );

grant select, insert, delete on public.exam_topics to authenticated;
