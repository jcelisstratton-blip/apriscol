-- Cuentas anteriores al flujo de afiliación: vincular la cuenta con su registro de FEDEANCO (tercero) probando documento + microchip,
-- con las mismas protecciones de traer_animales_libro (límite de intentos, respuesta neutra, titular = titular del tercero), sin importar animales.
create table if not exists public.vinculos_federacion (
  user_id uuid primary key references auth.users(id) on delete cascade,
  tercero_id uuid not null references public.terceros(id) on delete cascade,
  titular_id uuid not null,
  verificado_en timestamptz not null default now()
);
alter table public.vinculos_federacion enable row level security;
create policy vinculos_federacion_ver_propio on public.vinculos_federacion for select to authenticated using (user_id = (select auth.uid()));
grant select on public.vinculos_federacion to authenticated;

create or replace function public.vincular_datos_federacion(p_finca uuid, p_documento text, p_chip text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_digitos text := private.normalizar_documento(p_documento);
  v_chip text := regexp_replace(upper(coalesce(p_chip, '')), '[^A-Z0-9]', '', 'g');
  v_titular uuid; v_tercero uuid; v_verificado boolean := false; v_intentos int;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  if not private.puede_gestionar(p_finca) then
    raise exception 'Solo el propietario o un administrador de la finca puede hacerlo.' using errcode = 'insufficient_privilege';
  end if;
  if char_length(v_digitos) < 5 then raise exception 'Escribe el número de documento completo.' using errcode = 'check_violation'; end if;
  if char_length(v_chip) < 4 then raise exception 'Escribe el microchip de uno de tus animales.' using errcode = 'check_violation'; end if;

  select count(*) into v_intentos from public.intentos_reclamo where user_id = v_uid and created_at > now() - interval '1 hour';
  if v_intentos >= 10 then raise exception 'Demasiados intentos. Espera un rato antes de volver a probar.' using errcode = 'P0001'; end if;

  select id into v_titular from public.libro_titulares
   where entidad = 'ANCO' and documento_hash in (private.hash_documento(v_digitos), case when char_length(v_digitos) = 10 then private.hash_documento(left(v_digitos, 9)) end)
   limit 1;
  if v_titular is not null then
    select count(*) into v_intentos from public.intentos_reclamo where titular_id = v_titular and not encontrado and created_at > now() - interval '1 hour';
    if v_intentos >= 30 then raise exception 'Demasiados intentos con este documento. Inténtalo más tarde.' using errcode = 'P0001'; end if;
    select exists (select 1 from public.libro_genealogico l where l.titular_id = v_titular and regexp_replace(upper(l.chip), '[^A-Z0-9]', '', 'g') = v_chip) into v_verificado;
    if v_verificado then
      select t.id into v_tercero from public.terceros t where t.titular_id = v_titular limit 1;
      if v_tercero is null then v_verificado := false; end if;
    end if;
  end if;

  insert into public.intentos_reclamo (user_id, encontrado, titular_id) values (v_uid, v_verificado, v_titular);
  if not v_verificado then return jsonb_build_object('encontrado', false); end if;
  insert into public.vinculos_federacion (user_id, tercero_id, titular_id) values (v_uid, v_tercero, v_titular)
    on conflict (user_id) do update set tercero_id = excluded.tercero_id, titular_id = excluded.titular_id, verificado_en = now();
  return jsonb_build_object('encontrado', true);
end;
$$;
revoke execute on function public.vincular_datos_federacion(uuid, text, text) from public, anon;
grant execute on function public.vincular_datos_federacion(uuid, text, text) to authenticated;

-- Los datos salen de la afiliación verificada O del vínculo probado.
create or replace function public.datos_afiliado_federacion()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_tercero uuid; v_persona jsonb; v_prefijos jsonb;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  select a.tercero_id into v_tercero from public.afiliaciones_federacion a where a.user_id = v_uid and a.estado = 'aprobada' and a.datos_verificados_en is not null;
  if v_tercero is null then
    select v.tercero_id into v_tercero from public.vinculos_federacion v where v.user_id = v_uid;
  end if;
  if v_tercero is null then
    raise exception 'Primero tienes que verificar tu documento y tu microchip.' using errcode = 'insufficient_privilege';
  end if;
  select jsonb_build_object('nombre', t.nombre, 'telefonos', t.telefonos, 'direccion', t.direccion, 'profesion', t.profesion,
                            'documento_tipo', coalesce(t.documento_tipo, t.tid_origen), 'documento', t.nid_propietario, 'correo', t.correo, 'url', t.url, 'fecha_ingreso', t.fecha_ingreso,
                            'departamento', (select d.nombre from public.divipola_departamentos d where d.codigo = t.departamento_dane),
                            'municipio', (select m.nombre from public.divipola_municipios m where m.codigo = t.municipio_dane))
    into v_persona from public.terceros t where t.id = v_tercero;
  select coalesce(jsonb_agg(jsonb_build_object('prefijo', x.prefijo, 'criadero', x.criadero, 'direccion', x.direccion, 'en_libro', x.en_libro,
                            'asignado', x.asignado, 'fecha_asignacion', x.fecha_asignacion,
                            'departamento', (select d.nombre from public.divipola_departamentos d where d.codigo = x.departamento_dane),
                            'municipio', (select m.nombre from public.divipola_municipios m where m.codigo = x.municipio_dane)) order by x.en_libro desc, x.asignado desc, x.ord), '[]'::jsonb)
    into v_prefijos from private.prefijos_del_afiliado(v_tercero) x;
  return jsonb_build_object('persona', coalesce(v_persona, '{}'::jsonb), 'prefijos', v_prefijos);
end;
$$;
