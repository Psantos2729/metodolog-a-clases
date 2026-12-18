-- Cada cuenta ve solo sus tareas y no puede colgarlas en materias ajenas.
\set ON_ERROR_STOP on
insert into auth.users (id) values
  ('00000000-0000-0000-0000-0000000000c1'), ('00000000-0000-0000-0000-0000000000c2');

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c1';
insert into public.subjects (id, name, color) values ('00000000-0000-0000-0000-0000000005a1', 'Física', '#E07A2E');
insert into public.items (subject_id, title, points_max, points_got) values
  ('00000000-0000-0000-0000-0000000005a1', 'Informe', 10, 8);

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c2';
do $$
begin
  assert (select count(*) from public.items) = 0, 'C2 no ve las tareas de C1';
  begin
    insert into public.items (subject_id, title) values ('00000000-0000-0000-0000-0000000005a1', 'Colada');
    raise exception 'FALLO: C2 colgó una tarea en una materia de C1';
  exception when insufficient_privilege then null;
  end;
end $$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c1';
do $$
begin
  begin
    update public.items set points_got = 12;
    raise exception 'FALLO: aceptó 12 de 10';
  exception when check_violation then null;
  end;
  begin
    update public.items set doc_url = 'javascript:alert(1)';
    raise exception 'FALLO: aceptó un enlace que no es https';
  exception when check_violation then null;
  end;
  begin
    update public.items set kind = 'examen', teacher = true;
    raise exception 'FALLO: un examen marcado como rubro del profesor';
  exception when check_violation then null;
  end;
  update public.items set teacher = true;
  begin
    update public.items set period = 7;
    raise exception 'FALLO: aceptó el informe 7';
  exception when check_violation then null;
  end;
  delete from public.subjects;
  assert (select count(*) from public.items) = 0, 'al borrar la materia se borran sus tareas';
end $$;
reset role;

select 'OK: RLS de tareas' as resultado;
