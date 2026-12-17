-- Materias de cada cuenta. Uso personal: el navegador lee y escribe directo, la RLS
-- limita cada fila a su dueño.
create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(name) between 1 and 60),
  -- normal: seguimiento completo · especial: Laboratorio y Seminario · registro: solo nota (Deporte)
  kind text not null default 'normal' check (kind in ('normal', 'especial', 'registro')),
  color text not null check (color ~ '^#[0-9A-Fa-f]{6}$'),
  goal numeric(5, 2) not null default 85 check (goal between 0 and 100),
  position smallint not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

alter table public.subjects enable row level security;

create policy "solo el dueño" on public.subjects
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Supabase no da permisos automáticos a tablas nuevas en todos los proyectos.
grant select, insert, update, delete on public.subjects to authenticated;
