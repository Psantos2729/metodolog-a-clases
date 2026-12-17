-- Cada cuenta ve solo sus tarjetas y no puede colgarlas en materias o lecciones ajenas.
\set ON_ERROR_STOP on
insert into auth.users (id) values
  ('00000000-0000-0000-0000-0000000000e1'), ('00000000-0000-0000-0000-0000000000e2');

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000e1';
insert into public.subjects (id, name, color) values ('00000000-0000-0000-0000-0000000007a1', 'Biología', '#3E9B5B');
insert into public.lessons (id, subject_id, title) values ('00000000-0000-0000-0000-0000000007b1', '00000000-0000-0000-0000-0000000007a1', 'Célula');
insert into public.cards (subject_id, lesson_id, key, front, back) values
  ('00000000-0000-0000-0000-0000000007a1', '00000000-0000-0000-0000-0000000007b1', '¿Qué es?', '¿Qué es?', 'La unidad de la vida');

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000e2';
insert into public.subjects (id, name, color) values ('00000000-0000-0000-0000-0000000007a2', 'Biología', '#3E9B5B');
do $$
begin
  assert (select count(*) from public.cards) = 0, 'E2 no ve las tarjetas de E1';
  begin
    insert into public.cards (subject_id, front) values ('00000000-0000-0000-0000-0000000007a1', 'Colada');
    raise exception 'FALLO: E2 colgó una tarjeta en una materia de E1';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.cards (subject_id, lesson_id, front) values
      ('00000000-0000-0000-0000-0000000007a2', '00000000-0000-0000-0000-0000000007b1', 'Colada');
    raise exception 'FALLO: E2 colgó una tarjeta en una lección de E1';
  exception when insufficient_privilege then null;
  end;
end $$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000e1';
do $$
begin
  begin
    insert into public.cards (subject_id, lesson_id, key, front) values
      ('00000000-0000-0000-0000-0000000007a1', '00000000-0000-0000-0000-0000000007b1', '¿Qué es?', 'Repetida');
    raise exception 'FALLO: aceptó dos tarjetas con la misma clave en la lección';
  exception when unique_violation then null;
  end;
  delete from public.lessons;
  assert (select count(*) from public.cards) = 0, 'al borrar la lección se borran sus tarjetas';
end $$;

reset role;
select 'OK: RLS de tarjetas' as resultado;
