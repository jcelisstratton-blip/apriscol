-- Prefijos del afiliado: el asignado y los tres que pidió (prefijo_solicitado1..3), sin repetir, el del libro genealógico primero; y el prefijo de la finca.
alter table public.fincas add column prefijo text, add constraint fincas_prefijo_ck check (char_length(prefijo) <= 12);

create function private.prefijos_del_afiliado(p_tercero uuid)
returns table (prefijo text, criadero text, departamento_dane text, municipio_dane text, direccion text, en_libro boolean, asignado boolean, fecha_asignacion date, ord int)
language sql stable security definer set search_path = ''
as $$
  select x.pref, x.criadero, x.departamento_dane, x.municipio_dane, x.direccion, x.en_libro, x.asignado, x.fecha_asignacion, x.ord
    from (
      select distinct on (c.pref) c.pref, c.ord, f.criadero, f.departamento_dane, f.municipio_dane, f.direccion, f.fecha_asignacion,
             (c.ord = 1) as asignado,
             exists (select 1 from public.libro_genealogico l
                      where l.prefijo = c.pref and l.titular_id = (select t.titular_id from public.terceros t where t.id = p_tercero)) as en_libro
        from public.prefijos f
        cross join lateral (values (f.prefijo, 1), (f.prefijo_solicitado1, 2), (f.prefijo_solicitado2, 3), (f.prefijo_solicitado3, 4)) as c(pref, ord)
       where (f.tercero_socio_id = p_tercero or f.nid_propietario = (select t.nid_propietario from public.terceros t where t.id = p_tercero))
         and c.pref is not null and btrim(c.pref) <> ''
       order by c.pref, c.ord
    ) x
   order by x.en_libro desc, x.asignado desc, x.ord, x.pref;
$$;
revoke execute on function private.prefijos_del_afiliado(uuid) from public, anon, authenticated;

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
                            'asignado', x.asignado, 'fecha_asignacion', x.fecha_asignacion,
                            'departamento', (select d.nombre from public.divipola_departamentos d where d.codigo = x.departamento_dane),
                            'municipio', (select m.nombre from public.divipola_municipios m where m.codigo = x.municipio_dane)) order by x.en_libro desc, x.asignado desc, x.ord), '[]'::jsonb)
    into v_prefijos from private.prefijos_del_afiliado(v_a.tercero_id) x;
  return jsonb_build_object('persona', coalesce(v_persona, '{}'::jsonb), 'prefijos', v_prefijos);
end;
$$;
revoke execute on function public.datos_afiliado_federacion() from public, anon;
grant execute on function public.datos_afiliado_federacion() to authenticated;
