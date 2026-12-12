-- «Consecutivos» en Apriscol: el afiliado ve los formularios, pide consecutivos (federacion_solicitudes_consecutivos) y mira en qué van.
-- Una sola definición de «afiliado»: solicitud aprobada, vínculo, o afiliado nuevo con su soporte de pago aprobado.
create function private.tercero_afiliado_federacion() returns uuid
language sql stable security definer set search_path = ''
as $$
  select coalesce(
    (select a.tercero_id from public.afiliaciones_federacion a where a.user_id = (select auth.uid()) and a.estado = 'aprobada'),
    (select v.tercero_id from public.vinculos_federacion v where v.user_id = (select auth.uid())),
    (select t.id from public.terceros t where t.cuenta_user_id = (select auth.uid()) and private.soporte_afiliacion_aprobado()));
$$;
revoke execute on function private.tercero_afiliado_federacion() from public, anon, authenticated;

create or replace function public.solicitar_consecutivos(p_formulario text, p_cantidad integer) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare v_uid uuid := auth.uid(); v_tercero uuid; v_id uuid;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  v_tercero := private.tercero_afiliado_federacion();
  if v_tercero is null then raise exception 'Para pedir consecutivos primero debes estar afiliado a FEDEANCO.' using errcode = 'insufficient_privilege'; end if;
  if p_cantidad is null or p_cantidad < 1 or p_cantidad > 200 then raise exception 'La cantidad debe estar entre 1 y 200.' using errcode = 'check_violation'; end if;
  if not exists (select 1 from public.formularios f where f.codigo = p_formulario) then raise exception 'Ese formulario no existe.' using errcode = 'check_violation'; end if;
  -- Candado por persona y formulario: dos toques a la vez no crean dos solicitudes.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('consecutivos:' || v_uid::text || p_formulario));
  if exists (select 1 from public.federacion_solicitudes_consecutivos s where s.solicitante_id = v_uid and s.formulario_codigo = p_formulario and s.aprobada_en is null) then
    raise exception 'Ya tienes una solicitud pendiente de ese formulario.' using errcode = 'unique_violation';
  end if;
  insert into public.federacion_solicitudes_consecutivos (solicitante_id, solicitante_correo, tercero_id, formulario_codigo, cantidad)
  values (v_uid, (select email from auth.users where id = v_uid), v_tercero, p_formulario, p_cantidad) returning id into v_id;
  return v_id;
end $$;

create function public.mis_consecutivos() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare v_uid uuid := (select auth.uid()); v_tercero uuid;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  v_tercero := private.tercero_afiliado_federacion();
  if v_tercero is null then return jsonb_build_object('afiliado', false, 'formularios', '[]'::jsonb, 'solicitudes', '[]'::jsonb); end if;
  return jsonb_build_object(
    'afiliado', true,
    'formularios', coalesce((select jsonb_agg(jsonb_build_object('codigo', f.codigo, 'descripcion', f.descripcion, 'valor', f.valor,
        'disponibles', (select count(*) from public.consecutivos x where x.tercero_id = v_tercero and x.formulario_codigo = f.codigo and x.estado = 0),
        'pendiente', (select s.cantidad from public.federacion_solicitudes_consecutivos s where s.solicitante_id = v_uid and s.formulario_codigo = f.codigo and s.aprobada_en is null limit 1)) order by f.id)
      from public.formularios f where f.codigo is not null), '[]'::jsonb),
    'solicitudes', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select s.id, s.formulario_codigo as formulario, s.cantidad, s.solicitada_en, s.aprobada_en, s.numeros, s.nota
          from public.federacion_solicitudes_consecutivos s where s.solicitante_id = v_uid order by s.solicitada_en desc limit 50) x), '[]'::jsonb));
end $$;
revoke execute on function public.mis_consecutivos() from public, anon;
grant execute on function public.mis_consecutivos() to authenticated;

-- «Solicitar CRG» usa la misma definición de afiliado.
create or replace function private.crg_contexto(p_parto uuid, out o_finca uuid, out o_tercero uuid, out o_req text[])
language plpgsql stable security definer set search_path = ''
as $$
declare v_uid uuid := (select auth.uid()); v_madre uuid; v_tipo text; v_fecha date; v_empadre boolean := false;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  select p.finca_id, p.madre_id, s.tipo, s.fecha into o_finca, v_madre, v_tipo, v_fecha
    from public.partos p left join public.servicios s on s.id = p.servicio_id and s.finca_id = p.finca_id where p.id = p_parto;
  if o_finca is null or not private.puede_gestionar(o_finca) then
    raise exception 'No encontramos ese parto.' using errcode = 'insufficient_privilege';
  end if;
  o_tercero := private.tercero_afiliado_federacion();
  if o_tercero is null then return; end if;
  if v_tipo = 'monta_natural' then
    select exists (select 1 from public.empadronamiento_hembras eh join public.empadronamientos e on e.id = eh.empadronamiento_id and e.finca_id = eh.finca_id
                    where eh.finca_id = o_finca and eh.hembra_id = v_madre and e.cerrado_en is not null and e.fecha_base = v_fecha) into v_empadre;
  end if;
  o_req := case v_tipo when 'transferencia_embrionaria' then array['A03','A04']
                       when 'inseminacion' then array['A02','A04']
                       else case when v_empadre then array['A01a','A04'] else array['A01','A04'] end end;
end;
$$;
