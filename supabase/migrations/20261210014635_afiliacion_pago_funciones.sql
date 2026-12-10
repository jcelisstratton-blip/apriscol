-- Segunda parte: lectura del equipo, comprobante sin finca, aprobar crea la finca y datos de FEDEANCO tras documento + microchip.
-- El equipo ya veía todo en el bucket (política anterior `comprobantes_pago_ver`): una carpeta de persona no es de una finca, así que se amplía.
drop policy comprobantes_pago_ver on storage.objects;
create policy comprobantes_pago_ver on storage.objects for select to authenticated
  using (
    bucket_id = 'comprobantes-pago'
    and ((select private.es_admin_plataforma())
         or (private.carpeta_finca(name) is not null and (select private.puede_gestionar(private.carpeta_finca(name)))))
  );

-- La persona envía su comprobante (sin finca todavía).
create function public.enviar_comprobante_afiliacion(p_ruta text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_a public.afiliaciones_federacion%rowtype;
begin
  if v_uid is null then
    raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege';
  end if;
  select * into v_a from public.afiliaciones_federacion where user_id = v_uid for update;
  if not found or v_a.estado not in ('correo_verificado', 'pago_enviado') then
    raise exception 'Primero tienes que verificar tu correo de afiliado.' using errcode = 'insufficient_privilege';
  end if;
  if p_ruta is null or p_ruta !~ ('^' || v_uid::text || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$') then
    raise exception 'El comprobante no es válido. Súbelo de nuevo.' using errcode = 'check_violation';
  end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'comprobantes-pago' and o.name = p_ruta) then
    raise exception 'No encontramos el archivo del comprobante. Súbelo de nuevo.' using errcode = 'check_violation';
  end if;
  update public.afiliaciones_federacion
     set estado = 'pago_enviado', comprobante_path = p_ruta, pago_enviado_en = now(), motivo_rechazo = null
   where id = v_a.id;
end;
$$;
revoke execute on function public.enviar_comprobante_afiliacion(text) from public, anon;
grant execute on function public.enviar_comprobante_afiliacion(text) to authenticated;

-- Los prefijos (criaderos) de un tercero, el que tiene animales en el libro genealógico primero y luego por antigüedad.
create function private.prefijos_del_tercero(p_tercero uuid)
returns table (prefijo text, criadero text, departamento_dane text, municipio_dane text, direccion text, en_libro boolean)
language sql stable security definer set search_path = ''
as $$
  select p.prefijo, p.criadero, p.departamento_dane, p.municipio_dane, p.direccion,
         exists (select 1 from public.libro_genealogico l
                  where l.prefijo = p.prefijo and l.titular_id = (select t.titular_id from public.terceros t where t.id = p_tercero)) as en_libro
    from public.prefijos p
   where p.tercero_socio_id = p_tercero
      or p.nid_propietario = (select t.nid_propietario from public.terceros t where t.id = p_tercero)
   order by 6 desc, p.fecha_asignacion nulls last, p.prefijo;
$$;
revoke execute on function private.prefijos_del_tercero(uuid) from public, anon, authenticated;

-- Aprobar: confirma el primer mes de Hacienda y deja a la persona con su finca (la que ya tenga como propietaria, o una nueva con el nombre de su
-- criadero del libro), con la tarifa de afiliado. Todo o nada.
create or replace function public.admin_aprobar_afiliacion(p_id uuid, p_monto_cop numeric default null, p_referencia text default null) returns date
language plpgsql security definer set search_path = ''
as $$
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
    select coalesce(nullif(btrim((select x.criadero from private.prefijos_del_tercero(v_a.tercero_id) x limit 1)), ''), 'Mi finca') into v_nombre;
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

-- Lo que FEDEANCO tiene de la persona y de sus criaderos, SOLO tras probar documento + microchip (la base lo vuelve a comprobar aquí).
create function public.datos_afiliado_federacion() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_a public.afiliaciones_federacion%rowtype;
  v_persona jsonb;
  v_prefijos jsonb;
begin
  if v_uid is null then
    raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege';
  end if;
  select * into v_a from public.afiliaciones_federacion where user_id = v_uid and estado = 'aprobada' and datos_verificados_en is not null;
  if not found then
    raise exception 'Primero tienes que verificar tu documento y tu microchip.' using errcode = 'insufficient_privilege';
  end if;
  select jsonb_build_object('nombre', t.nombre, 'telefonos', t.telefonos, 'direccion', t.direccion, 'profesion', t.profesion,
                            'departamento', (select d.nombre from public.divipola_departamentos d where d.codigo = t.departamento_dane),
                            'municipio', (select m.nombre from public.divipola_municipios m where m.codigo = t.municipio_dane))
    into v_persona from public.terceros t where t.id = v_a.tercero_id;
  select coalesce(jsonb_agg(jsonb_build_object('prefijo', x.prefijo, 'criadero', x.criadero, 'direccion', x.direccion, 'en_libro', x.en_libro,
                            'departamento', (select d.nombre from public.divipola_departamentos d where d.codigo = x.departamento_dane),
                            'municipio', (select m.nombre from public.divipola_municipios m where m.codigo = x.municipio_dane))), '[]'::jsonb)
    into v_prefijos from private.prefijos_del_tercero(v_a.tercero_id) x;
  return jsonb_build_object('persona', coalesce(v_persona, '{}'::jsonb), 'prefijos', v_prefijos);
end;
$$;
revoke execute on function public.datos_afiliado_federacion() from public, anon;
grant execute on function public.datos_afiliado_federacion() to authenticated;
