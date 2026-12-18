-- Ajustes y plantillas: cada cuenta ve solo los suyos; enlaces solo de Moodle y Google Docs.
\set ON_ERROR_STOP on
insert into auth.users (id) values
  ('00000000-0000-0000-0000-0000000000b7'), ('00000000-0000-0000-0000-0000000000b8');

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b7';
insert into public.subjects (id, name, color) values ('00000000-0000-0000-0000-0000000009a1', 'Literatura', '#B0457E');
insert into public.settings (moodle_url) values ('https://moodle.colegio.edu/calendar/export_execute.php?userid=1&authtoken=x');
insert into public.templates (subject_id, name, url) values
  ('00000000-0000-0000-0000-0000000009a1', 'Ensayo', 'https://docs.google.com/document/d/abc123/edit');

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b8';
do $$
begin
  assert (select count(*) from public.settings) = 0, 'B8 no ve los ajustes de B7';
  assert (select count(*) from public.templates) = 0, 'B8 no ve las plantillas de B7';
  begin
    insert into public.templates (subject_id, name, url) values
      ('00000000-0000-0000-0000-0000000009a1', 'Colada', 'https://docs.google.com/document/d/x');
    raise exception 'FALLO: B8 colgó una plantilla en una materia de B7';
  exception when insufficient_privilege then null;
  end;
end $$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b7';
do $$
begin
  begin
    update public.settings set periods = '[1,2,3,4,5,6,7]';
    raise exception 'FALLO: aceptó 7 informes';
  exception when check_violation then null;
  end;
  begin
    update public.settings set moodle_url = 'https://evil.com/robar';
    raise exception 'FALLO: aceptó un enlace que no es del calendario de Moodle';
  exception when check_violation then null;
  end;
  begin
    update public.templates set url = 'javascript:alert(1)';
    raise exception 'FALLO: aceptó una plantilla que no es de Google Docs';
  exception when check_violation then null;
  end;
end $$;

reset role;
select 'OK: RLS de ajustes y plantillas' as resultado;
