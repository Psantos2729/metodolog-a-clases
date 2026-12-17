-- Bitácora: un registro por día. Los domingos también guarda la revisión semanal (week_*).
create table public.journal (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  studied text not null default '' check (length(studied) <= 2000),
  mood smallint check (mood between 1 and 5),
  tomorrow text not null default '' check (length(tomorrow) <= 2000),
  minutes integer check (minutes between 0 and 1440),
  week_good text not null default '' check (length(week_good) <= 4000),
  week_bad text not null default '' check (length(week_bad) <= 4000),
  week_plan text not null default '' check (length(week_plan) <= 4000),
  updated_at timestamptz not null default now(),
  unique (user_id, day)
);

alter table public.journal enable row level security;

create policy "solo el dueño" on public.journal
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

grant select, insert, update, delete on public.journal to authenticated;
