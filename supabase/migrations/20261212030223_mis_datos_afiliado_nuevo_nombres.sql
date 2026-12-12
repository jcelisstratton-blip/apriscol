-- «mis_datos_afiliado_nuevo» devuelve también el nombre del departamento y del municipio (la pantalla los muestra por nombre, no por código DANE).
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
    'criadero', (select to_jsonb(x) from (select p.criadero, p.direccion, p.prefijo_solicitado1, p.prefijo_solicitado2, p.prefijo_solicitado3,
                   (select d.nombre from public.divipola_departamentos d where d.codigo = p.departamento_dane) as departamento,
                   (select m.nombre from public.divipola_municipios m where m.codigo = p.municipio_dane) as municipio
                   from public.prefijos p where p.tercero_socio_id = v_t.id and p.datos_origen ->> 'origen' = 'afiliarme' limit 1) x),
    'inventario', (select to_jsonb(i) - 'user_id' from public.inventario_inicial_afiliado i where i.user_id = v_uid));
end;
$$;
