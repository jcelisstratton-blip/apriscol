-- La aprobación de una afiliación nombra la finca con el criadero del afiliado (el del libro genealógico primero) usando private.prefijos_del_afiliado,
-- para poder quitar private.prefijos_del_tercero.
create or replace function public.admin_aprobar_afiliacion(p_id uuid, p_monto_cop numeric default null, p_referencia text default null)
returns date language plpgsql security definer set search_path = '' as $$
declare
  v_a public.afiliaciones_federacion%rowtype;
  v_vence date;
  v_finca uuid;
  v_nombre text;
begin
  if not private.es_admin_plataforma() then
    raise exception 'Solo el administrador de la plataforma puede hacer esto.' using errcode = 'insufficient_privilege';
  end if;
  select * into v_a from public.afiliaciones_federacion where id = p_id for update;
  if not found then
    raise exception 'No encontramos esa afiliación.';
  end if;
  if v_a.estado <> 'pago_enviado' then
    raise exception 'Esta afiliación no tiene un comprobante por aprobar.';
  end if;
  select m.finca_id into v_finca from public.finca_miembros m
   where m.user_id = v_a.user_id and m.rol = 'propietario' order by m.created_at limit 1;
  if v_finca is null then
    select coalesce(nullif(btrim((select x.criadero from private.prefijos_del_afiliado(v_a.tercero_id) x order by x.en_libro desc, x.asignado desc, x.ord limit 1)), ''), 'Mi finca') into v_nombre;
    insert into public.fincas (nombre, created_by) values (left(v_nombre, 120), v_a.user_id) returning id into v_finca;
  end if;
  perform set_config('apriscol.asignando_tarifa', 'on', true);
  update public.fincas set tarifa = 'afiliado_fedeanco' where id = v_finca and tarifa = 'estandar';
  perform set_config('apriscol.asignando_tarifa', 'off', true);
  v_vence := public.admin_confirmar_pago(v_finca, 'hacienda', 'mensual', 20, p_monto_cop, coalesce(nullif(btrim(p_referencia), ''), 'Afiliación FEDEANCO'));
  update public.afiliaciones_federacion
     set estado = 'aprobada', finca_id = v_finca, aprobada_en = now(), aprobada_por = auth.uid(), motivo_rechazo = null
   where id = v_a.id;
  perform private.auditar('afiliacion_aprobada', v_finca, jsonb_build_object('afiliacion', v_a.id, 'vence_despues', v_vence));
  return v_vence;
end;
$$;
