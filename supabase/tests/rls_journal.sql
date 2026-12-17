-- Cada cuenta ve solo su bitácora y tiene un registro por día.
\set ON_ERROR_STOP on
insert into auth.users (id) values
  ('00000000-0000-0000-0000-0000000000a7'), ('00000000-0000-0000-0000-0000000000a8');

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a7';
insert into public.journal (day, studied, mood, minutes) values ('2026-12-17', 'Ondas', 4, 45);

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a8';
do $$
begin
  assert (select count(*) from public.journal) = 0, 'A8 no ve la bitácora de A7';
  update public.journal set studied = 'colado';
  begin
    insert into public.journal (user_id, day) values ('00000000-0000-0000-0000-0000000000a7', '2026-12-18');
    raise exception 'FALLO: A8 escribió en la bitácora de A7';
  exception when insufficient_privilege then null;
  end;
end $$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a7';
do $$
begin
  assert (select studied from public.journal) = 'Ondas', 'A8 no pudo cambiar la bitácora de A7';
  begin
    insert into public.journal (day) values ('2026-12-17');
    raise exception 'FALLO: dos registros el mismo día';
  exception when unique_violation then null;
  end;
  begin
    update public.journal set mood = 6;
    raise exception 'FALLO: aceptó ánimo 6';
  exception when check_violation then null;
  end;
end $$;

reset role;
select 'OK: RLS de bitácora' as resultado;
