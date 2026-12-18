-- Temas de examen: cada cuenta ve los suyos y solo liga sus exámenes con sus lecciones.
\set ON_ERROR_STOP on
insert into auth.users (id) values
  ('00000000-0000-0000-0000-0000000000c7'), ('00000000-0000-0000-0000-0000000000c8');

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c7';
insert into public.subjects (id, name, color) values ('00000000-0000-0000-0000-00000000aaa1', 'Física', '#E07A2E');
insert into public.lessons (id, subject_id, title) values ('00000000-0000-0000-0000-00000000bbb1', '00000000-0000-0000-0000-00000000aaa1', 'Ondas');
insert into public.items (id, subject_id, kind, title) values
  ('00000000-0000-0000-0000-00000000ccc1', '00000000-0000-0000-0000-00000000aaa1', 'examen', 'Parcial'),
  ('00000000-0000-0000-0000-00000000ccc2', '00000000-0000-0000-0000-00000000aaa1', 'tarea', 'Informe');
insert into public.exam_topics (item_id, lesson_id) values ('00000000-0000-0000-0000-00000000ccc1', '00000000-0000-0000-0000-00000000bbb1');
do $$
begin
  begin
    insert into public.exam_topics (item_id, lesson_id) values ('00000000-0000-0000-0000-00000000ccc2', '00000000-0000-0000-0000-00000000bbb1');
    raise exception 'FALLO: aceptó temas en una tarea que no es examen';
  exception when insufficient_privilege then null;
  end;
end $$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c8';
do $$
begin
  assert (select count(*) from public.exam_topics) = 0, 'C8 no ve los temas de C7';
  begin
    insert into public.exam_topics (item_id, lesson_id) values ('00000000-0000-0000-0000-00000000ccc1', '00000000-0000-0000-0000-00000000bbb1');
    raise exception 'FALLO: C8 ligó temas al examen de C7';
  exception when insufficient_privilege or unique_violation then null;
  end;
end $$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c7';
do $$
begin
  delete from public.lessons;
  assert (select count(*) from public.exam_topics) = 0, 'al borrar la lección se quita del examen';
end $$;

reset role;
select 'OK: RLS de temas de examen' as resultado;
