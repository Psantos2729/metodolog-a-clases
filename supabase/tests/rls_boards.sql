-- Cada cuenta ve solo sus pizarras y no puede ligarlas a lecciones o materias ajenas.
\set ON_ERROR_STOP on
insert into auth.users (id) values
  ('00000000-0000-0000-0000-0000000000f1'), ('00000000-0000-0000-0000-0000000000f2');

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000f1';
insert into public.subjects (id, name, color) values ('00000000-0000-0000-0000-0000000008a1', 'Física', '#E07A2E');
insert into public.lessons (id, subject_id, title) values ('00000000-0000-0000-0000-0000000008b1', '00000000-0000-0000-0000-0000000008a1', 'Ondas');
insert into public.boards (key, lesson_id, scene) values
  ('leccion:00000000-0000-0000-0000-0000000008b1', '00000000-0000-0000-0000-0000000008b1', '{"h": 720, "shapes": []}'),
  ('libre', null, '{"h": 720, "shapes": []}');

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000f2';
do $$
begin
  assert (select count(*) from public.boards) = 0, 'F2 no ve las pizarras de F1';
  insert into public.boards (key, scene) values ('libre', '{"h": 720, "shapes": []}'); -- cada cuenta tiene su libre
  begin
    insert into public.boards (key, lesson_id, scene) values
      ('leccion:00000000-0000-0000-0000-0000000008b1', '00000000-0000-0000-0000-0000000008b1', '{}');
    raise exception 'FALLO: F2 ligó una pizarra a una lección de F1';
  exception when insufficient_privilege then null;
  end;
end $$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000f1';
do $$
begin
  begin
    insert into public.boards (key, scene) values ('otra-cosa', '{}');
    raise exception 'FALLO: aceptó una clave inventada';
  exception when check_violation then null;
  end;
  delete from public.lessons;
  assert (select count(*) from public.boards) = 1, 'al borrar la lección se borra su pizarra';
end $$;

reset role;
select 'OK: RLS de pizarras' as resultado;
