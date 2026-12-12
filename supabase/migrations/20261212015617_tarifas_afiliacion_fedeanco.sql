-- Tarifas de afiliación a FEDEANCO por categoría (pesos colombianos). Catálogo global de solo lectura (regla 12): se carga solo por migración.
create table public.tarifas_afiliacion (
  id                      smallint primary key generated always as identity,
  categoria               text not null,
  tipo                    text,
  afiliacion              integer not null check (afiliacion >= 0),
  sostenimiento_trimestral integer check (sostenimiento_trimestral >= 0),
  orden                   smallint not null,
  created_at              timestamptz not null default now(),
  unique (categoria, tipo)
);
comment on table public.tarifas_afiliacion is 'Tarifas de afiliación a FEDEANCO por categoría, en pesos colombianos: pago único de afiliación y sostenimiento trimestral (null si no aplica, como el formulario).';
comment on column public.tarifas_afiliacion.afiliacion is 'Valor de la afiliación (o del formulario de afiliación), en COP.';
comment on column public.tarifas_afiliacion.sostenimiento_trimestral is 'Valor del sostenimiento cada trimestre, en COP; null si la fila no lo tiene.';

alter table public.tarifas_afiliacion enable row level security;
revoke all on public.tarifas_afiliacion from anon, authenticated;
grant select on public.tarifas_afiliacion to authenticated;
create policy tarifas_afiliacion_select on public.tarifas_afiliacion for select to authenticated using (true);

insert into public.tarifas_afiliacion (categoria, tipo, afiliacion, sostenimiento_trimestral, orden) values
  ('PERSONA NATURAL', null, 386000, 155000, 1),
  ('PERSONA JURIDICA', 'SIN ANIMO DE LUCRO', 386000, 190000, 2),
  ('PERSONA JURIDICA', 'CON ANIMO DE LUCRO', 510000, 251000, 3),
  ('ENTIDADES ESTATALES Y UNIVERSIDADES', null, 841000, 434000, 4),
  ('FORMULARIO DE AFILIACION', null, 127000, null, 5);
