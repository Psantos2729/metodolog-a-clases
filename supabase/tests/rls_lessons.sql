-- Cada cuenta ve solo sus lecciones y no puede colgarlas en materias ajenas.
\set ON_ERROR_STOP on
insert into auth.users (id) values
  ('00000000-0000-0000-0000-0000000000d1'), ('00000000-0000-0000-0000-0000000000d2');

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000d1';
insert into public.subjects (id, name, color) values ('00000000-0000-0000-0000-0000000006a1', 'Química', '#C9568A');
insert into public.lessons (subject_id, title, body, quiz) values
  ('00000000-0000-0000-0000-0000000006a1', 'Enlaces', '# Enlaces', '[{"q": "¿Qué es?", "a": "Unión"}]');

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000d2';
do $$
begin
  assert (select count(*) from public.lessons) = 0, 'D2 no ve las lecciones de D1';
  begin
    insert into public.lessons (subject_id, title) values ('00000000-0000-0000-0000-0000000006a1', 'Colada');
    raise exception 'FALLO: D2 colgó una lección en una materia de D1';
  exception when insufficient_privilege then null;
  end;
end $$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000d1';
do $$
begin
  begin
    update public.lessons set obsidian_url = 'javascript:alert(1)';
    raise exception 'FALLO: aceptó un enlace que no es de Obsidian';
  exception when check_violation then null;
  end;
  begin
    update public.lessons set quiz = '{"q": 1}';
    raise exception 'FALLO: aceptó un autoexamen que no es lista';
  exception when check_violation then null;
  end;
end $$;

reset role;
select 'OK: RLS de lecciones' as resultado;
