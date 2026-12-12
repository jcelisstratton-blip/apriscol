-- Quien ya tiene finca y se afilia después (desde un nacimiento): su finca toma el prefijo asignado y la tarifa de afiliado, sin crear otra.
create or replace function public.crear_mi_finca_afiliado(p_departamento text, p_municipio text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_finca uuid;
  v_p record;
  v_i public.inventario_inicial_afiliado%rowtype;
  v_especies public.especie[] := '{}';
  v_dep text := nullif(btrim(coalesce(p_departamento, '')), '');
  v_mun text := nullif(btrim(coalesce(p_municipio, '')), '');
  v_c1 text; v_c2 text;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  -- Un candado por persona: dos pestañas a la vez no crean dos fincas.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('finca_afiliado:' || v_uid::text));
  select m.finca_id into v_finca from public.finca_miembros m where m.user_id = v_uid order by (m.rol = 'propietario') desc, m.created_at limit 1;
  select * into v_i from public.inventario_inicial_afiliado where user_id = v_uid;
  if not found or not private.soporte_afiliacion_aprobado() then
    if v_finca is not null then return v_finca; end if;
    raise exception 'Primero completa tus datos de afiliado.' using errcode = 'check_violation';
  end if;
  select p.criadero, p.direccion, p.prefijo into v_p
    from public.prefijos p join public.terceros t on t.id = p.tercero_socio_id
   where t.cuenta_user_id = v_uid and p.datos_origen ->> 'origen' = 'afiliarme' limit 1;
  if not found then
    if v_finca is not null then return v_finca; end if;
    raise exception 'Primero llena los datos de tu criadero.' using errcode = 'check_violation';
  end if;

  if v_finca is not null then
    perform set_config('apriscol.asignando_tarifa', 'on', true);
    update public.fincas f set tarifa = 'afiliado_fedeanco', prefijo = coalesce(nullif(f.prefijo, ''), v_p.prefijo)
     where f.id = v_finca and exists (select 1 from public.finca_miembros m where m.finca_id = f.id and m.user_id = v_uid and m.rol = 'propietario');
    perform set_config('apriscol.asignando_tarifa', 'off', true);
    return v_finca;
  end if;

  if v_i.cabras_hembras_cabretonas + v_i.cabras_adultas + v_i.cabros_reproductores + v_i.cabros_adultos + v_i.cabros_jovenes > 0
     or exists (select 1 from public.razas r where r.id = any (v_i.razas) and r.especie = 'caprino') then
    v_especies := v_especies || 'caprino'::public.especie;
  end if;
  if v_i.ovejas_hembras_borregas + v_i.ovejas_adultas + v_i.carneros + v_i.borregos > 0
     or exists (select 1 from public.razas r where r.id = any (v_i.razas) and r.especie = 'ovino') then
    v_especies := v_especies || 'ovino'::public.especie;
  end if;
  if cardinality(v_especies) = 0 then v_especies := array['caprino']::public.especie[]; end if;
  if v_dep is not null then
    select g.nivel1_codigo, g.nivel2_codigo into v_c1, v_c2 from public.geo_codigos('CO', v_dep, coalesce(v_mun, '')) g;
  end if;
  insert into public.fincas (nombre, departamento, municipio, vereda, especies, prefijo, nivel1_codigo, nivel2_codigo, departamento_dane, municipio_dane, created_by)
  values (left(coalesce(nullif(btrim(v_p.criadero), ''), 'Mi finca'), 120), left(v_dep, 60), left(v_mun, 80), left(v_p.direccion, 80), v_especies, v_p.prefijo, v_c1, v_c2, v_c1, v_c2, v_uid)
  returning id into v_finca;
  -- El afiliado nuevo queda con la tarifa de afiliado (Hacienda por US$ 20 cuando decida pasarse).
  perform set_config('apriscol.asignando_tarifa', 'on', true);
  update public.fincas set tarifa = 'afiliado_fedeanco' where id = v_finca;
  perform set_config('apriscol.asignando_tarifa', 'off', true);
  update public.perfiles set finca_activa_id = v_finca where id = v_uid;
  return v_finca;
end;
$$;
