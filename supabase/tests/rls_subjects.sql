-- Cada cuenta ve y cambia solo sus materias; nadie anónimo entra.
\set ON_ERROR_STOP on
insert into auth.users (id) values
  ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into public.subjects (name, color) values ('Física', '#E07A2E');
update public.subjects set goal = 90 where name = 'Física';

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
do $$
begin
  assert (select count(*) from public.subjects) = 0, 'B no ve las materias de A';
  update public.subjects set goal = 10;
  begin
    insert into public.subjects (user_id, name, color)
      values ('00000000-0000-0000-0000-00000000000a', 'Intrusa', '#000000');
    raise exception 'FALLO: B creó una materia a nombre de A';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.subjects (name, color, goal) values ('Mate', '#000000', 120);
    raise exception 'FALLO: aceptó una meta de 120';
  exception when check_violation then null;
  end;
end $$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
do $$
begin
  assert (select goal from public.subjects where name = 'Física') = 90, 'B no pudo cambiar la meta de A';
end $$;
reset role;

set role anon;
do $$
begin
  perform 1 from public.subjects;
  raise exception 'FALLO: anon leyó materias';
exception when insufficient_privilege then null;
end $$;
reset role;

select 'OK: RLS de materias' as resultado;
