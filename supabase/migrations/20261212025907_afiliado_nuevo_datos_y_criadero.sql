-- Quien paga el formulario de afiliación sin estar en `terceros` y cuyo soporte aprueba el equipo (`solicitudes_afiliacion_soporte`) llena aquí, en orden:
--  1. sus datos como tercero de la federación (con fecha y lugar de nacimiento), 2. su criadero y los prefijos que pide (`prefijos`) y
--  3. su inventario inicial. Retrocompatible: solo agrega columnas, una secuencia, una tabla y funciones.
-- Estas tablas son de la federación (las edita su equipo): la persona NO escribe en ellas directo; lo hace con funciones que exigen soporte aprobado,
-- escriben solo su propia fila y ya existen para leer lo suyo con su sesión (RLS activa).

alter table public.terceros
  add column fecha_nacimiento date check (fecha_nacimiento is null or (fecha_nacimiento >= date '1900-01-01' and fecha_nacimiento <= current_date)),
  add column lugar_nacimiento text check (lugar_nacimiento is null or char_length(lugar_nacimiento) <= 120),
  add column cuenta_user_id uuid unique references auth.users (id) on delete set null;
comment on column public.terceros.cuenta_user_id is 'Cuenta de Apriscol que creó este tercero desde «Afiliarme a FEDEANCO» (quien no estaba en terceros). Los terceros del volcado no la tienen.';

create sequence private.prefijos_id_origen_afiliarme_seq start 2000000;

-- Inventario inicial: una fila por persona (aún no tiene finca cuando lo llena). Los conteos son animales por categoría.
create table public.inventario_inicial_afiliado (
  user_id uuid primary key references auth.users (id) on delete cascade,
  razas smallint[] not null default '{}',
  cabras_hembras_cabretonas integer not null default 0 check (cabras_hembras_cabretonas between 0 and 100000),
  cabras_adultas integer not null default 0 check (cabras_adultas between 0 and 100000),
  cabros_reproductores integer not null default 0 check (cabros_reproductores between 0 and 100000),
  cabros_adultos integer not null default 0 check (cabros_adultos between 0 and 100000),
  cabros_jovenes integer not null default 0 check (cabros_jovenes between 0 and 100000),
  ovejas_hembras_borregas integer not null default 0 check (ovejas_hembras_borregas between 0 and 100000),
  ovejas_adultas integer not null default 0 check (ovejas_adultas between 0 and 100000),
  carneros integer not null default 0 check (carneros between 0 and 100000),
  borregos integer not null default 0 check (borregos between 0 and 100000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.inventario_inicial_afiliado is 'Inventario inicial que declara quien se afilia a FEDEANCO desde «Afiliarme» (razas y animales por categoría). Por persona y no por finca: todavía no tiene finca. La persona y la federación lo leen; solo escribe guardar_inventario_inicial_afiliado.';
alter table public.inventario_inicial_afiliado enable row level security;
revoke all on public.inventario_inicial_afiliado from anon, authenticated;
grant select on public.inventario_inicial_afiliado to authenticated;
create policy inventario_inicial_afiliado_select on public.inventario_inicial_afiliado for select to authenticated
  using (user_id = (select auth.uid()) or (select private.es_admin_plataforma()) or (select private.es_admin_federacion()));

-- ¿Su soporte de pago ya fue aprobado? (el paso de datos solo se abre entonces)
create function private.soporte_afiliacion_aprobado() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.solicitudes_afiliacion_soporte where user_id = (select auth.uid()) and estado = 'aprobado') $$;
revoke execute on function private.soporte_afiliacion_aprobado() from public, anon;
grant execute on function private.soporte_afiliacion_aprobado() to authenticated;

-- Lo que ya tiene guardado la persona, para precargar las pantallas.
create function public.mis_datos_afiliado_nuevo() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_t public.terceros%rowtype;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  if not private.soporte_afiliacion_aprobado() then return null; end if;
  select * into v_t from public.terceros where cuenta_user_id = v_uid;
  return jsonb_build_object(
    'tercero', case when v_t.id is null then null else jsonb_build_object(
      'documento_tipo', v_t.documento_tipo, 'documento', v_t.nid_propietario, 'nombre', v_t.nombre, 'telefonos', v_t.telefonos, 'direccion', v_t.direccion,
      'departamento_dane', v_t.departamento_dane, 'municipio_dane', v_t.municipio_dane, 'profesion', v_t.profesion, 'url', v_t.url,
      'fecha_nacimiento', v_t.fecha_nacimiento, 'lugar_nacimiento', v_t.lugar_nacimiento) end,
    'criadero', (select to_jsonb(x) from (select p.criadero, p.departamento_dane, p.municipio_dane, p.direccion, p.prefijo_solicitado1, p.prefijo_solicitado2, p.prefijo_solicitado3
                   from public.prefijos p where p.tercero_socio_id = v_t.id and p.datos_origen ->> 'origen' = 'afiliarme' limit 1) x),
    'inventario', (select to_jsonb(i) - 'user_id' from public.inventario_inicial_afiliado i where i.user_id = v_uid));
end;
$$;
revoke execute on function public.mis_datos_afiliado_nuevo() from public, anon;
grant execute on function public.mis_datos_afiliado_nuevo() to authenticated;

-- Paso 1: crea o corrige su tercero. El documento se fija al crear (no se cambia después). Si el documento ya está en la federación, no se toca nada
-- y se le dice que entre con documento y microchip (con tope de intentos por hora para que no sirva para sondear documentos).
create function public.guardar_mis_datos_afiliado(
  p_documento_tipo text, p_documento text, p_nombre text, p_telefonos text, p_direccion text, p_departamento_dane text, p_municipio_dane text,
  p_profesion text, p_url text, p_fecha_nacimiento date, p_lugar_nacimiento text
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_doc text := private.normalizar_documento(p_documento);
  v_nombre text := nullif(btrim(coalesce(p_nombre, '')), '');
  v_t public.terceros%rowtype;
  v_id uuid;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  if not private.soporte_afiliacion_aprobado() then
    raise exception 'Primero el equipo debe aprobar tu soporte de pago.' using errcode = 'insufficient_privilege';
  end if;
  if v_nombre is null or char_length(v_nombre) > 120 then raise exception 'Escribe tu nombre completo.' using errcode = 'check_violation'; end if;
  if p_fecha_nacimiento is null then raise exception 'Escribe tu fecha de nacimiento.' using errcode = 'check_violation'; end if;
  if nullif(btrim(coalesce(p_lugar_nacimiento, '')), '') is null then raise exception 'Escribe tu lugar de nacimiento.' using errcode = 'check_violation'; end if;

  select * into v_t from public.terceros where cuenta_user_id = v_uid for update;
  if found then
    update public.terceros set nombre = v_nombre, telefonos = nullif(btrim(coalesce(p_telefonos, '')), ''), direccion = nullif(btrim(coalesce(p_direccion, '')), ''),
           departamento_dane = nullif(p_departamento_dane, ''), municipio_dane = nullif(p_municipio_dane, ''), profesion = nullif(btrim(coalesce(p_profesion, '')), ''),
           url = nullif(btrim(coalesce(p_url, '')), ''), fecha_nacimiento = p_fecha_nacimiento, lugar_nacimiento = btrim(p_lugar_nacimiento)
     where id = v_t.id;
    return v_t.id;
  end if;

  if p_documento_tipo not in ('CC', 'CE', 'NIT', 'OTRO') then raise exception 'Elige el tipo de documento.' using errcode = 'check_violation'; end if;
  if char_length(v_doc) < 5 then raise exception 'Escribe el número de documento completo.' using errcode = 'check_violation'; end if;
  if (select count(*) from public.intentos_reclamo where user_id = v_uid and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'Demasiados intentos. Espera un rato antes de volver a probar.' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.terceros where nid_propietario = v_doc) then
    insert into public.intentos_reclamo (user_id, encontrado) values (v_uid, false);
    raise exception 'No pudimos registrar ese documento. Si ya estás en la federación, trae tus animales con tu documento y el microchip de uno de ellos.' using errcode = 'unique_violation';
  end if;
  insert into public.terceros (documento_tipo, tid_origen, nid_propietario, nombre, telefonos, direccion, departamento_dane, municipio_dane, correo, profesion, url,
                               persona_juridica, fecha_nacimiento, lugar_nacimiento, cuenta_user_id, observaciones)
  values (p_documento_tipo, p_documento_tipo, v_doc, v_nombre, nullif(btrim(coalesce(p_telefonos, '')), ''), nullif(btrim(coalesce(p_direccion, '')), ''),
          nullif(p_departamento_dane, ''), nullif(p_municipio_dane, ''), (select u.email::text from auth.users u where u.id = v_uid),
          nullif(btrim(coalesce(p_profesion, '')), ''), nullif(btrim(coalesce(p_url, '')), ''), p_documento_tipo = 'NIT', p_fecha_nacimiento, btrim(p_lugar_nacimiento), v_uid,
          'Creado por la persona desde «Afiliarme a FEDEANCO»')
  returning id into v_id;
  return v_id;
end;
$$;
revoke execute on function public.guardar_mis_datos_afiliado(text, text, text, text, text, text, text, text, text, date, text) from public, anon;
grant execute on function public.guardar_mis_datos_afiliado(text, text, text, text, text, text, text, text, text, date, text) to authenticated;

-- Paso 2: su criadero y los prefijos que pide (hasta tres). Una sola fila por persona; la federación asigna el prefijo después.
create function public.guardar_mi_criadero_afiliado(
  p_criadero text, p_departamento_dane text, p_municipio_dane text, p_direccion text, p_prefijo1 text, p_prefijo2 text, p_prefijo3 text
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_t public.terceros%rowtype;
  v_criadero text := nullif(btrim(coalesce(p_criadero, '')), '');
  v_pref text[] := array[upper(nullif(btrim(coalesce(p_prefijo1, '')), '')), upper(nullif(btrim(coalesce(p_prefijo2, '')), '')), upper(nullif(btrim(coalesce(p_prefijo3, '')), ''))];
  v_id uuid;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  if not private.soporte_afiliacion_aprobado() then
    raise exception 'Primero el equipo debe aprobar tu soporte de pago.' using errcode = 'insufficient_privilege';
  end if;
  select * into v_t from public.terceros where cuenta_user_id = v_uid;
  if not found then raise exception 'Primero llena tus datos personales.' using errcode = 'check_violation'; end if;
  if v_criadero is null or char_length(v_criadero) > 120 then raise exception 'Escribe el nombre de tu criadero.' using errcode = 'check_violation'; end if;
  if v_pref[1] is null then raise exception 'Escribe al menos el primer prefijo que quieres.' using errcode = 'check_violation'; end if;
  if exists (select 1 from unnest(v_pref) x where x is not null and x !~ '^[A-Z0-9 ]{2,12}$') then
    raise exception 'Cada prefijo lleva de 2 a 12 letras o números.' using errcode = 'check_violation';
  end if;

  select id into v_id from public.prefijos where tercero_socio_id = v_t.id and datos_origen ->> 'origen' = 'afiliarme' for update;
  if v_id is null then
    insert into public.prefijos (id_origen, criadero, departamento_dane, municipio_dane, direccion, prefijo_solicitado1, prefijo_solicitado2, prefijo_solicitado3,
                                 nid_propietario, tid_socio, tercero_socio_id, fecha_solicitud, estado, datos_origen)
    values (nextval('private.prefijos_id_origen_afiliarme_seq')::integer, v_criadero, nullif(p_departamento_dane, ''), nullif(p_municipio_dane, ''),
            nullif(btrim(coalesce(p_direccion, '')), ''), v_pref[1], v_pref[2], v_pref[3], v_t.nid_propietario, v_t.documento_tipo, v_t.id,
            (now() at time zone 'America/Bogota')::date, 0, jsonb_build_object('origen', 'afiliarme'))
    returning id into v_id;
  else
    update public.prefijos set criadero = v_criadero, departamento_dane = nullif(p_departamento_dane, ''), municipio_dane = nullif(p_municipio_dane, ''),
           direccion = nullif(btrim(coalesce(p_direccion, '')), ''), prefijo_solicitado1 = v_pref[1], prefijo_solicitado2 = v_pref[2], prefijo_solicitado3 = v_pref[3]
     where id = v_id;
  end if;
  return v_id;
end;
$$;
revoke execute on function public.guardar_mi_criadero_afiliado(text, text, text, text, text, text, text) from public, anon;
grant execute on function public.guardar_mi_criadero_afiliado(text, text, text, text, text, text, text) to authenticated;

-- Paso 3: inventario inicial (razas del catálogo y animales por categoría). Una sola fila por persona.
create function public.guardar_inventario_inicial_afiliado(p_razas smallint[], p_cantidades jsonb) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_claves constant text[] := array['cabras_hembras_cabretonas','cabras_adultas','cabros_reproductores','cabros_adultos','cabros_jovenes','ovejas_hembras_borregas','ovejas_adultas','carneros','borregos'];
  v_k text; v_n integer; v_c integer[] := '{}';
  v_razas smallint[] := coalesce((select array_agg(distinct x) from unnest(coalesce(p_razas, '{}')) x), '{}');
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  if not private.soporte_afiliacion_aprobado() then
    raise exception 'Primero el equipo debe aprobar tu soporte de pago.' using errcode = 'insufficient_privilege';
  end if;
  if not exists (select 1 from public.terceros where cuenta_user_id = v_uid) then
    raise exception 'Primero llena tus datos personales.' using errcode = 'check_violation';
  end if;
  if cardinality(v_razas) > 20 or (select count(*) from public.razas where id = any (v_razas)) <> cardinality(v_razas) then
    raise exception 'Alguna raza no es válida.' using errcode = 'check_violation';
  end if;
  foreach v_k in array v_claves loop
    v_n := coalesce(nullif(p_cantidades ->> v_k, '')::integer, 0);
    if v_n < 0 or v_n > 100000 then raise exception 'Las cantidades van de 0 a 100.000.' using errcode = 'check_violation'; end if;
    v_c := v_c || v_n;
  end loop;
  insert into public.inventario_inicial_afiliado as i (user_id, razas, cabras_hembras_cabretonas, cabras_adultas, cabros_reproductores, cabros_adultos, cabros_jovenes,
                                                      ovejas_hembras_borregas, ovejas_adultas, carneros, borregos)
  values (v_uid, v_razas, v_c[1], v_c[2], v_c[3], v_c[4], v_c[5], v_c[6], v_c[7], v_c[8], v_c[9])
  on conflict (user_id) do update set razas = excluded.razas, cabras_hembras_cabretonas = excluded.cabras_hembras_cabretonas, cabras_adultas = excluded.cabras_adultas,
    cabros_reproductores = excluded.cabros_reproductores, cabros_adultos = excluded.cabros_adultos, cabros_jovenes = excluded.cabros_jovenes,
    ovejas_hembras_borregas = excluded.ovejas_hembras_borregas, ovejas_adultas = excluded.ovejas_adultas, carneros = excluded.carneros,
    borregos = excluded.borregos, updated_at = now();
end;
$$;
revoke execute on function public.guardar_inventario_inicial_afiliado(smallint[], jsonb) from public, anon;
grant execute on function public.guardar_inventario_inicial_afiliado(smallint[], jsonb) to authenticated;
