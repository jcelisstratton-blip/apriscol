-- 1) Documento soporte de la solicitud de consecutivos: bucket propio, privado, en la carpeta de la persona.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('soportes-consecutivos', 'soportes-consecutivos', false, 5242880, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;

-- Puede adjuntar quien es afiliado y lleva menos de 20 archivos en las últimas 24 horas.
create function private.puede_adjuntar_soporte_consecutivo() returns boolean
language sql stable security definer set search_path = ''
as $$
  select private.tercero_afiliado_federacion() is not null
     and (select count(*) from storage.objects o where o.bucket_id = 'soportes-consecutivos'
            and (storage.foldername(o.name))[1] = (select auth.uid())::text and o.created_at > now() - interval '24 hours') < 20;
$$;
revoke execute on function private.puede_adjuntar_soporte_consecutivo() from public, anon;
grant execute on function private.puede_adjuntar_soporte_consecutivo() to authenticated;

create policy soportes_consecutivos_subir on storage.objects for insert to authenticated with check (
  bucket_id = 'soportes-consecutivos'
  and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select private.puede_adjuntar_soporte_consecutivo()));
create policy soportes_consecutivos_ver on storage.objects for select to authenticated using (
  bucket_id = 'soportes-consecutivos'
  and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.es_admin_federacion()) or (select private.es_admin_plataforma())));

alter table public.federacion_solicitudes_consecutivos add column soporte_ruta text;

-- 2) La solicitud exige el soporte.
create function public.solicitar_consecutivos(p_formulario text, p_cantidad integer, p_soporte text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare v_uid uuid := auth.uid(); v_tercero uuid; v_id uuid;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  v_tercero := private.tercero_afiliado_federacion();
  if v_tercero is null then raise exception 'Para pedir consecutivos primero debes estar afiliado a FEDEANCO.' using errcode = 'insufficient_privilege'; end if;
  if p_cantidad is null or p_cantidad < 1 or p_cantidad > 200 then raise exception 'La cantidad debe estar entre 1 y 200.' using errcode = 'check_violation'; end if;
  if not exists (select 1 from public.formularios f where f.codigo = p_formulario) then raise exception 'Ese formulario no existe.' using errcode = 'check_violation'; end if;
  if p_soporte is null or p_soporte !~ ('^' || v_uid::text || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$')
     or not exists (select 1 from storage.objects o where o.bucket_id = 'soportes-consecutivos' and o.name = p_soporte) then
    raise exception 'Adjunta el documento soporte.' using errcode = 'check_violation';
  end if;
  -- Candado por persona y formulario: dos toques a la vez no crean dos solicitudes.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('consecutivos:' || v_uid::text || p_formulario));
  if exists (select 1 from public.federacion_solicitudes_consecutivos s where s.solicitante_id = v_uid and s.formulario_codigo = p_formulario and s.aprobada_en is null) then
    raise exception 'Ya tienes una solicitud pendiente de ese formulario.' using errcode = 'unique_violation';
  end if;
  insert into public.federacion_solicitudes_consecutivos (solicitante_id, solicitante_correo, tercero_id, formulario_codigo, cantidad, soporte_ruta)
  values (v_uid, (select email from auth.users where id = v_uid), v_tercero, p_formulario, p_cantidad, p_soporte) returning id into v_id;
  return v_id;
end $$;
revoke execute on function public.solicitar_consecutivos(text, integer, text) from public, anon;
grant execute on function public.solicitar_consecutivos(text, integer, text) to authenticated;

-- La firma anterior queda solo para no romper una pantalla vieja abierta: ya no crea solicitudes sin soporte.
create or replace function public.solicitar_consecutivos(p_formulario text, p_cantidad integer) returns uuid
language plpgsql security definer set search_path = ''
as $$
begin
  raise exception 'Adjunta el documento soporte. Actualiza la pantalla para verlo.' using errcode = 'check_violation';
end $$;

create or replace function public.mis_consecutivos() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare v_uid uuid := (select auth.uid()); v_tercero uuid;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  v_tercero := private.tercero_afiliado_federacion();
  if v_tercero is null then return jsonb_build_object('afiliado', false, 'formularios', '[]'::jsonb, 'solicitudes', '[]'::jsonb); end if;
  return jsonb_build_object(
    'afiliado', true,
    'formularios', coalesce((select jsonb_agg(jsonb_build_object('codigo', f.codigo, 'descripcion', f.descripcion, 'observaciones', f.observaciones, 'valor', f.valor,
        'disponibles', (select count(*) from public.consecutivos x where x.tercero_id = v_tercero and x.formulario_codigo = f.codigo and x.estado = 0),
        'pendiente', (select s.cantidad from public.federacion_solicitudes_consecutivos s where s.solicitante_id = v_uid and s.formulario_codigo = f.codigo and s.aprobada_en is null limit 1)) order by f.id)
      from public.formularios f where f.codigo is not null), '[]'::jsonb),
    'solicitudes', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select s.id, s.formulario_codigo as formulario, s.cantidad, s.solicitada_en, s.aprobada_en, s.numeros, s.nota, s.soporte_ruta is not null as con_soporte
          from public.federacion_solicitudes_consecutivos s where s.solicitante_id = v_uid order by s.solicitada_en desc limit 50) x), '[]'::jsonb));
end $$;
-- 3) Tarifa de afiliado para los afiliados nuevos.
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
  select m.finca_id into v_finca from public.finca_miembros m where m.user_id = v_uid order by m.created_at limit 1;
  if v_finca is not null then return v_finca; end if;
  select * into v_i from public.inventario_inicial_afiliado where user_id = v_uid;
  if not found or not private.soporte_afiliacion_aprobado() then
    raise exception 'Primero completa tus datos de afiliado.' using errcode = 'check_violation';
  end if;
  select p.criadero, p.direccion, p.prefijo into v_p
    from public.prefijos p join public.terceros t on t.id = p.tercero_socio_id
   where t.cuenta_user_id = v_uid and p.datos_origen ->> 'origen' = 'afiliarme' limit 1;
  if not found then raise exception 'Primero llena los datos de tu criadero.' using errcode = 'check_violation'; end if;
  -- Las especies salen de lo que dijo tener: sus animales y las razas que marcó.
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

do $$
begin
  perform set_config('apriscol.asignando_tarifa', 'on', true);
  update public.fincas f set tarifa = 'afiliado_fedeanco'
   where f.tarifa = 'estandar'
     and exists (select 1 from public.inventario_inicial_afiliado i join public.solicitudes_afiliacion_soporte s on s.user_id = i.user_id and s.estado = 'aprobado'
                  where i.user_id = f.created_by);
  perform set_config('apriscol.asignando_tarifa', 'off', true);
end $$;
