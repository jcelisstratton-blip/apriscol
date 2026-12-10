-- «Mis datos» completos: la dirección web (opcional, editable) y, solo informativos, el tipo y número de identificación, el correo y la fecha de ingreso que FEDEANCO tiene del afiliado.
alter table public.perfiles add column url text, add constraint perfiles_url_ck check (char_length(url) <= 200);

create or replace function public.datos_afiliado_federacion() returns jsonb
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
                            'documento_tipo', coalesce(t.documento_tipo, t.tid_origen), 'documento', t.nid_propietario, 'correo', t.correo, 'url', t.url, 'fecha_ingreso', t.fecha_ingreso,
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
