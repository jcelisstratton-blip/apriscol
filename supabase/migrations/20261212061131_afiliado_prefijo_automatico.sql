-- El prefijo del afiliado nuevo ya no se pide: al enviar su información la base le asigna uno de 4 letras al azar (A–Z) que no esté en `prefijos.prefijo`.
create function private.asignar_prefijo_afiliado(p_user uuid) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid;
  v_prefijo text;
  i integer;
begin
  select p.id, p.prefijo into v_id, v_prefijo
    from public.prefijos p join public.terceros t on t.id = p.tercero_socio_id
   where t.cuenta_user_id = p_user and p.datos_origen ->> 'origen' = 'afiliarme'
   limit 1 for update of p;
  if v_id is null or coalesce(v_prefijo, '') <> '' then return v_prefijo; end if;
  -- Un candado por transacción: dos envíos a la vez no pueden sacar el mismo.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('apriscol:prefijo_afiliado'));
  for i in 1..200 loop
    select pg_catalog.string_agg(pg_catalog.chr(65 + pg_catalog.floor(pg_catalog.random() * 26)::integer), '') into v_prefijo from pg_catalog.generate_series(1, 4);
    exit when not exists (select 1 from public.prefijos p where upper(btrim(p.prefijo)) = v_prefijo);
    v_prefijo := null;
  end loop;
  if v_prefijo is null then raise exception 'No pudimos asignar tu prefijo. Intenta de nuevo.'; end if;
  update public.prefijos set prefijo = v_prefijo, fecha_asignacion = (now() at time zone 'America/Bogota')::date where id = v_id;
  return v_prefijo;
end;
$$;
revoke execute on function private.asignar_prefijo_afiliado(uuid) from public, anon, authenticated;

-- Paso 2 sin prefijos solicitados (la firma no cambia: los parámetros p_prefijo* se ignoran).
create or replace function public.guardar_mi_criadero_afiliado(
  p_criadero text, p_departamento_dane text, p_municipio_dane text, p_direccion text, p_prefijo1 text, p_prefijo2 text, p_prefijo3 text
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_t public.terceros%rowtype;
  v_criadero text := nullif(btrim(coalesce(p_criadero, '')), '');
  v_id uuid;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  if not private.soporte_afiliacion_aprobado() then
    raise exception 'Primero el equipo debe aprobar tu soporte de pago.' using errcode = 'insufficient_privilege';
  end if;
  select * into v_t from public.terceros where cuenta_user_id = v_uid;
  if not found then raise exception 'Primero llena tus datos personales.' using errcode = 'check_violation'; end if;
  if v_criadero is null or char_length(v_criadero) > 120 then raise exception 'Escribe el nombre de tu criadero.' using errcode = 'check_violation'; end if;
  select id into v_id from public.prefijos where tercero_socio_id = v_t.id and datos_origen ->> 'origen' = 'afiliarme' for update;
  if v_id is null then
    insert into public.prefijos (id_origen, criadero, departamento_dane, municipio_dane, direccion,
                                 nid_propietario, tid_socio, tercero_socio_id, fecha_solicitud, estado, datos_origen)
    values (nextval('private.prefijos_id_origen_afiliarme_seq')::integer, v_criadero, nullif(p_departamento_dane, ''), nullif(p_municipio_dane, ''),
            nullif(btrim(coalesce(p_direccion, '')), ''), v_t.nid_propietario, v_t.documento_tipo, v_t.id,
            (now() at time zone 'America/Bogota')::date, 0, jsonb_build_object('origen', 'afiliarme'))
    returning id into v_id;
  else
    update public.prefijos set criadero = v_criadero, departamento_dane = nullif(p_departamento_dane, ''), municipio_dane = nullif(p_municipio_dane, ''),
           direccion = nullif(btrim(coalesce(p_direccion, '')), '')
     where id = v_id;
  end if;
  return v_id;
end;
$$;

create or replace function public.guardar_inventario_inicial_afiliado(p_razas smallint[], p_cantidades jsonb) returns void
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
  if cardinality(v_razas) > 100 or (select count(*) from public.razas where id = any (v_razas)) <> cardinality(v_razas) then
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
  -- Enviada toda la información: se le asigna su prefijo (una sola vez).
  perform private.asignar_prefijo_afiliado(v_uid);
end;
$$;

create or replace function public.mis_datos_afiliado_nuevo() returns jsonb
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
      'departamento', (select d.nombre from public.divipola_departamentos d where d.codigo = v_t.departamento_dane),
      'municipio', (select m.nombre from public.divipola_municipios m where m.codigo = v_t.municipio_dane),
      'profesion', v_t.profesion, 'url', v_t.url, 'fecha_nacimiento', v_t.fecha_nacimiento, 'lugar_nacimiento', v_t.lugar_nacimiento) end,
    'criadero', (select to_jsonb(x) from (select p.criadero, p.prefijo, p.direccion, p.prefijo_solicitado1, p.prefijo_solicitado2, p.prefijo_solicitado3,
                   (select d.nombre from public.divipola_departamentos d where d.codigo = p.departamento_dane) as departamento,
                   (select m.nombre from public.divipola_municipios m where m.codigo = p.municipio_dane) as municipio
                   from public.prefijos p where p.tercero_socio_id = v_t.id and p.datos_origen ->> 'origen' = 'afiliarme' limit 1) x),
    'inventario', (select to_jsonb(i) - 'user_id' from public.inventario_inicial_afiliado i where i.user_id = v_uid));
end;
$$;

-- Quienes ya habían enviado todo.
select private.asignar_prefijo_afiliado(t.cuenta_user_id)
  from public.terceros t join public.inventario_inicial_afiliado i on i.user_id = t.cuenta_user_id;
