-- Asociaciones (ANCO/FEDEANCO) y sus socios: dos tablas globales (sin finca_id) enlazadas a `terceros` y `prefijos`.
-- Solo estructura: los datos salen de los volcados de ANCO y no se versionan (ver docs/modulos/asociaciones.md).
-- Retrocompatible: solo agrega. `terceros.nid_asociacion` y `prefijos.nid_asociacion` no se tocan.

create table public.asociaciones (
  nid              text primary key check (nid ~ '^[0-9]+$'),            -- NIT de la asociación (NID_TERCERO del origen)
  nombre           text not null,
  departamento_dane text references public.divipola_departamentos (codigo),
  municipio_dane   text references public.divipola_municipios (codigo),
  direccion        text,
  telefonos        text,
  correo           text,
  url              text,
  fecha_ingreso    date,
  tercero_id       uuid unique references public.terceros (id) on delete set null,  -- la asociación como tercero
  created_at       timestamptz not null default now()
);
comment on table public.asociaciones is 'Asociaciones de ANCO/FEDEANCO. Catálogo global de solo lectura; se carga por migración o service_role.';
comment on column public.asociaciones.tercero_id is 'terceros.id de la asociación (terceros.nid_propietario = nid); null si aún no existe como tercero.';

create index asociaciones_departamento_idx on public.asociaciones (departamento_dane);
create index asociaciones_municipio_idx on public.asociaciones (municipio_dane);

create table public.asociacion_socios (
  asociacion_id text not null references public.asociaciones (nid) on delete cascade,
  tercero_id    uuid not null references public.terceros (id) on delete cascade,
  tipo_tercero  text check (tipo_tercero in ('DIRECTO', 'INDIRECTO', 'NO SOCIO', 'INDEPENDIENTE')),
  tipo_socio    text check (tipo_socio in ('Persona Natural', 'Con Animo de Lucro', 'Sin Animo de Lucro')),
  created_at    timestamptz not null default now(),
  primary key (asociacion_id, tercero_id)
);
comment on table public.asociacion_socios is 'Socios de cada asociación (enlaza asociaciones con terceros). Contiene personas: solo la lee el superadmin, como terceros.';
create index asociacion_socios_tercero_idx on public.asociacion_socios (tercero_id);

alter table public.prefijos
  add column asociacion_id text references public.asociaciones (nid) on delete set null;
create index prefijos_asociacion_idx on public.prefijos (asociacion_id);

-- RLS (regla 3 / 12): sin escritura para anon ni authenticated.
alter table public.asociaciones enable row level security;
alter table public.asociacion_socios enable row level security;

revoke all on public.asociaciones from anon, authenticated;
revoke all on public.asociacion_socios from anon, authenticated;
grant select on public.asociaciones to authenticated;
grant select on public.asociacion_socios to authenticated;

create policy asociaciones_select on public.asociaciones
  for select to authenticated using (true);
-- Los pares socio-asociación identifican personas: misma regla que `terceros` (solo el superadmin).
create policy asociacion_socios_select on public.asociacion_socios
  for select to authenticated using ((select private.es_admin_plataforma()));
