-- Afiliación a FEDEANCO con entrada endurecida: correo registrado en la federación → correo verificado → pago del primer mes de Hacienda
-- (tarifa de afiliado, US$ 20) con comprobante → aprobación manual del equipo → solo entonces documento + microchip.
--
--  · `afiliaciones_federacion`: una fila por cuenta que dijo ser afiliada Y cuyo correo coincide con el de un tercero afiliado (`public.terceros.correo`,
--    dato de la federación). Es una tabla de la PLATAFORMA (como `perfiles`/`solicitudes_plan`): la llave es la cuenta; `finca_id` se llena al enviar el
--    comprobante. Nadie escribe en ella desde el navegador: solo las funciones de abajo (security definer).
--  · Nada de esto revela si un correo está en la federación: el registro responde igual exista o no; el disparador de `auth.users` falla en silencio.
--  · El correo cuenta como reclamado por un tercero solo cuando queda VERIFICADO (índice único parcial): quien se registre con un correo ajeno sin
--    poder abrirlo no bloquea al dueño real.
--  · La finca se activa con Hacienda + tarifa de afiliado SOLO por `admin_aprobar_afiliacion` (superadmin), que reutiliza `admin_confirmar_pago`
--    (queda en `pagos` y en la bitácora). Nadie se autoactiva.
--  · Retrocompatible: tabla y funciones nuevas; la única restricción nueva (el paso de traer animales exige la afiliación aprobada) está en la migración 3.

create table public.afiliaciones_federacion (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  tercero_id uuid not null,
  finca_id uuid references public.fincas (id) on delete set null,
  estado text not null default 'correo_pendiente' check (estado in ('correo_pendiente', 'correo_verificado', 'pago_enviado', 'aprobada')),
  comprobante_path text,
  motivo_rechazo text,
  correo_verificado_en timestamptz,
  pago_enviado_en timestamptz,
  aprobada_en timestamptz,
  aprobada_por uuid,
  created_at timestamptz not null default now(),
  constraint afiliaciones_federacion_pago_ck check ((estado in ('pago_enviado', 'aprobada')) = (comprobante_path is not null and finca_id is not null and pago_enviado_en is not null)),
  constraint afiliaciones_federacion_aprobada_ck check ((estado = 'aprobada') = (aprobada_en is not null))
);
comment on table public.afiliaciones_federacion is 'Afiliación a FEDEANCO de una cuenta: correo coincidente con un tercero afiliado, verificado, pago con comprobante y aprobación del equipo. Solo escriben las funciones; lo lee la propia cuenta (sin el tercero) y el superadmin.';
-- Un tercero lo reclama una sola cuenta, y solo cuando su correo está verificado.
create unique index afiliaciones_federacion_tercero_uk on public.afiliaciones_federacion (tercero_id) where estado <> 'correo_pendiente';
create index afiliaciones_federacion_finca_idx on public.afiliaciones_federacion (finca_id) where finca_id is not null;
create index afiliaciones_federacion_estado_idx on public.afiliaciones_federacion (estado, pago_enviado_en);

alter table public.afiliaciones_federacion enable row level security;
revoke all on public.afiliaciones_federacion from anon, authenticated;
-- La cuenta ve su propio avance, sin el tercero ni el rastro interno; el equipo lee todo por las funciones admin.
grant select (id, user_id, finca_id, estado, motivo_rechazo, correo_verificado_en, pago_enviado_en, aprobada_en, created_at) on public.afiliaciones_federacion to authenticated;
create policy afiliaciones_federacion_propia on public.afiliaciones_federacion for select to authenticated using (user_id = (select auth.uid()));

-- Correo comparable: minúsculas, sin espacios y con la arroba de ancho completo («＠») convertida en la normal.
create function private.correo_comparable(p_correo text) returns text
language sql immutable set search_path = ''
as $$ select lower(btrim(replace(coalesce(p_correo, ''), '＠', '@'))) $$;

-- El tercero afiliado de ese correo que aún no está reclamado (null si no hay). «Afiliado» = en el listado de la federación, sin fecha de retiro
-- y no marcado «no socio» (`estado_tercero` no se usa: su significado no está confirmado). Es la única definición: si la regla cambia, cambia aquí.
create function private.tercero_afiliado_libre(p_correo text) returns uuid
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_id uuid;
  v_correo text := private.correo_comparable(p_correo);
begin
  if v_correo = '' then
    return null;
  end if;
  select t.id into v_id
    from public.terceros t
   where private.correo_comparable(t.correo) = v_correo
     and t.fecha_retiro is null
     and upper(replace(coalesce(t.tipo_socio, ''), ' ', '')) not in ('NOSOCIO')
     and not exists (select 1 from public.afiliaciones_federacion a where a.tercero_id = t.id and a.estado <> 'correo_pendiente')
   order by t.fecha_ingreso desc nulls last, t.id
   limit 1;
  return v_id;
end;
$$;
revoke execute on function private.correo_comparable(text), private.tercero_afiliado_libre(text) from public, anon, authenticated;

-- Al crear la cuenta: si dijo ser afiliada (`afiliado` en los datos del registro) y su correo es el de un tercero afiliado libre, queda la solicitud
-- pendiente de verificar el correo. Cualquier fallo se traga: crear la cuenta nunca falla ni cambia de respuesta según el correo.
create function private.afiliacion_al_registrarse() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_tercero uuid;
begin
  if coalesce(new.raw_user_meta_data ->> 'afiliado', '') <> 'true' then
    return new;
  end if;
  begin
    v_tercero := private.tercero_afiliado_libre(new.email);
    if v_tercero is not null then
      insert into public.afiliaciones_federacion (user_id, tercero_id) values (new.id, v_tercero);
    end if;
  exception when others then
    null;
  end;
  return new;
end;
$$;
revoke execute on function private.afiliacion_al_registrarse() from public, anon, authenticated;
create trigger on_auth_user_created_afiliacion after insert on auth.users
  for each row execute function private.afiliacion_al_registrarse();

-- La cuenta confirma que su correo ya está verificado: pasa de «correo_pendiente» a «correo_verificado». Devuelve el estado (null si no tiene solicitud).
-- Se vuelve a comprobar que el correo de la cuenta sigue siendo el del tercero (por si lo cambió) y que nadie más lo reclamó antes.
create function public.confirmar_correo_afiliado() returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_a public.afiliaciones_federacion%rowtype;
  v_correo text;
  v_confirmado timestamptz;
begin
  if v_uid is null then
    raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege';
  end if;
  select * into v_a from public.afiliaciones_federacion where user_id = v_uid for update;
  if not found then
    return null;
  end if;
  if v_a.estado <> 'correo_pendiente' then
    return v_a.estado;
  end if;
  select u.email::text, u.email_confirmed_at into v_correo, v_confirmado from auth.users u where u.id = v_uid;
  if v_confirmado is null then
    return v_a.estado;
  end if;
  if not exists (select 1 from public.terceros t where t.id = v_a.tercero_id and private.correo_comparable(t.correo) = private.correo_comparable(v_correo)) then
    delete from public.afiliaciones_federacion where id = v_a.id;
    return null;
  end if;
  begin
    update public.afiliaciones_federacion set estado = 'correo_verificado', correo_verificado_en = now() where id = v_a.id;
  exception when unique_violation then
    delete from public.afiliaciones_federacion where id = v_a.id;
    return null;
  end;
  return 'correo_verificado';
end;
$$;
revoke execute on function public.confirmar_correo_afiliado() from public, anon;
grant execute on function public.confirmar_correo_afiliado() to authenticated;

-- El propietario adjunta el comprobante del pago (el archivo ya está en el bucket `comprobantes-pago`, en la carpeta de su finca). Pasa a «pago_enviado».
-- Se puede volver a enviar mientras el equipo no lo apruebe (por ejemplo tras un rechazo).
create function public.enviar_comprobante_afiliacion(p_finca uuid, p_ruta text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_a public.afiliaciones_federacion%rowtype;
begin
  if v_uid is null or private.rol_en(p_finca) is distinct from 'propietario' then
    raise exception 'Solo el propietario de la finca puede enviar el comprobante.' using errcode = 'insufficient_privilege';
  end if;
  select * into v_a from public.afiliaciones_federacion where user_id = v_uid for update;
  if not found or v_a.estado not in ('correo_verificado', 'pago_enviado') then
    raise exception 'Primero tienes que verificar tu correo de afiliado.' using errcode = 'insufficient_privilege';
  end if;
  if p_ruta is null or p_ruta !~ ('^' || p_finca::text || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$') then
    raise exception 'El comprobante no es válido. Súbelo de nuevo.' using errcode = 'check_violation';
  end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'comprobantes-pago' and o.name = p_ruta) then
    raise exception 'No encontramos el archivo del comprobante. Súbelo de nuevo.' using errcode = 'check_violation';
  end if;
  update public.afiliaciones_federacion
     set estado = 'pago_enviado', finca_id = p_finca, comprobante_path = p_ruta, pago_enviado_en = now(), motivo_rechazo = null
   where id = v_a.id;
end;
$$;
revoke execute on function public.enviar_comprobante_afiliacion(uuid, text) from public, anon;
grant execute on function public.enviar_comprobante_afiliacion(uuid, text) to authenticated;

-- Equipo: afiliaciones por revisar (o todas) con el comprobante. El nombre del tercero es dato de la federación y solo lo ve el superadmin.
create function public.admin_listar_afiliaciones()
returns table (id uuid, estado text, finca_id uuid, finca_nombre text, correo text, tercero_nombre text, comprobante_path text, pago_enviado_en timestamptz, aprobada_en timestamptz, plan text, tarifa text)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not private.es_admin_plataforma() then
    raise exception 'Solo el equipo de Apriscol puede ver esto.' using errcode = 'insufficient_privilege';
  end if;
  return query
    select a.id, a.estado, a.finca_id, f.nombre::text, u.email::text, t.nombre::text, a.comprobante_path, a.pago_enviado_en, a.aprobada_en, f.plan::text, f.tarifa
      from public.afiliaciones_federacion a
      join auth.users u on u.id = a.user_id
      left join public.fincas f on f.id = a.finca_id
      left join public.terceros t on t.id = a.tercero_id
     where a.estado in ('pago_enviado', 'aprobada')
     order by (a.estado = 'pago_enviado') desc, coalesce(a.aprobada_en, a.pago_enviado_en) desc
     limit 200;
end;
$$;
revoke execute on function public.admin_listar_afiliaciones() from public, anon;
grant execute on function public.admin_listar_afiliaciones() to authenticated;

-- Aprobar: confirma el pago del primer mes de Hacienda (queda en `pagos` y en la bitácora), deja la tarifa de afiliado y marca la afiliación aprobada.
-- Todo o nada. Solo con el comprobante enviado.
create function public.admin_aprobar_afiliacion(p_id uuid, p_monto_cop numeric default null, p_referencia text default null) returns date
language plpgsql security definer set search_path = ''
as $$
declare
  v_a public.afiliaciones_federacion%rowtype;
  v_vence date;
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
  perform set_config('apriscol.asignando_tarifa', 'on', true);
  update public.fincas set tarifa = 'afiliado_fedeanco' where id = v_a.finca_id and tarifa = 'estandar';
  perform set_config('apriscol.asignando_tarifa', 'off', true);
  v_vence := public.admin_confirmar_pago(v_a.finca_id, 'hacienda', 'mensual', 20, p_monto_cop, coalesce(nullif(btrim(p_referencia), ''), 'Afiliación FEDEANCO'));
  update public.afiliaciones_federacion set estado = 'aprobada', aprobada_en = now(), aprobada_por = auth.uid(), motivo_rechazo = null where id = v_a.id;
  perform private.auditar('afiliacion_aprobada', v_a.finca_id, jsonb_build_object('afiliacion', v_a.id, 'vence_despues', v_vence));
  return v_vence;
end;
$$;
revoke execute on function public.admin_aprobar_afiliacion(uuid, numeric, text) from public, anon;
grant execute on function public.admin_aprobar_afiliacion(uuid, numeric, text) to authenticated;

-- Rechazar el comprobante (ilegible, monto distinto…): vuelve a «correo_verificado» con el motivo, para que lo envíe de nuevo.
create function public.admin_rechazar_afiliacion(p_id uuid, p_motivo text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_a public.afiliaciones_federacion%rowtype;
  v_motivo text := btrim(coalesce(p_motivo, ''));
begin
  if not private.es_admin_plataforma() then
    raise exception 'Solo el administrador de la plataforma puede hacer esto.' using errcode = 'insufficient_privilege';
  end if;
  if char_length(v_motivo) < 5 or char_length(v_motivo) > 300 then
    raise exception 'Escribe el motivo (entre 5 y 300 caracteres).';
  end if;
  select * into v_a from public.afiliaciones_federacion where id = p_id for update;
  if not found or v_a.estado <> 'pago_enviado' then
    raise exception 'Esta afiliación no tiene un comprobante por revisar.';
  end if;
  update public.afiliaciones_federacion
     set estado = 'correo_verificado', motivo_rechazo = v_motivo, comprobante_path = null, pago_enviado_en = null
   where id = v_a.id;
  perform private.auditar('afiliacion_rechazada', v_a.finca_id, jsonb_build_object('afiliacion', v_a.id, 'motivo', v_motivo));
end;
$$;
revoke execute on function public.admin_rechazar_afiliacion(uuid, text) from public, anon;
grant execute on function public.admin_rechazar_afiliacion(uuid, text) to authenticated;
