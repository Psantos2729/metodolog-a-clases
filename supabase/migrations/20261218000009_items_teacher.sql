-- Rubros que pone el profesor (apreciativa, actitudinal): cuentan en los 40 de tareas,
-- pero no tienen fecha ni se entregan.
alter table public.items
  add column teacher boolean not null default false,
  add constraint items_teacher_is_tarea check (not teacher or kind = 'tarea');
