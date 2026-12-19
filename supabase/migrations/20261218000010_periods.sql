-- Informes: el año tiene 6 con fechas (iguales para todas las materias), en 2 mitades de 3.
-- settings.periods = [{"start":"2027-01-12","end":"2027-02-20"}, …]; el índice + 1 es el número de informe.
alter table public.settings
  add column periods jsonb not null default '[]' check (jsonb_typeof(periods) = 'array' and jsonb_array_length(periods) <= 6);

-- Informe fijado a mano (exámenes y rubros sin fecha); si es null, se deduce de la fecha de entrega.
alter table public.items
  add column period smallint check (period between 1 and 6);
