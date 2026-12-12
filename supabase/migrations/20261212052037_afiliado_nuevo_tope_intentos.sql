-- El tope de intentos por documento repetido no contaba: el raise deshacía el insert en intentos_reclamo. Ahora devuelve null.
create or replace function public.guardar_mis_datos_afiliado(
  p_documento_tipo text, p_documento text, p_nombre text, p_telefonos text, p_direccion text, p_departamento_dane text, p_municipio_dane text,
  p_profesion text, p_url text, p_fecha_nacimiento date, p_lugar_nacimiento text
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_doc text := private.normalizar_documento(p_documento);
  v_nombre text := nullif(btrim(coalesce(p_nombre, '')), '');
  v_t public.terceros%rowtype;
  v_id uuid;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  if not private.soporte_afiliacion_aprobado() then
    raise exception 'Primero el equipo debe aprobar tu soporte de pago.' using errcode = 'insufficient_privilege';
  end if;
  if v_nombre is null or char_length(v_nombre) > 120 then raise exception 'Escribe tu nombre completo.' using errcode = 'check_violation'; end if;
  if p_fecha_nacimiento is null then raise exception 'Escribe tu fecha de nacimiento.' using errcode = 'check_violation'; end if;
  if nullif(btrim(coalesce(p_lugar_nacimiento, '')), '') is null then raise exception 'Escribe tu lugar de nacimiento.' using errcode = 'check_violation'; end if;

  select * into v_t from public.terceros where cuenta_user_id = v_uid for update;
  if found then
    update public.terceros set nombre = v_nombre, telefonos = nullif(btrim(coalesce(p_telefonos, '')), ''), direccion = nullif(btrim(coalesce(p_direccion, '')), ''),
           departamento_dane = nullif(p_departamento_dane, ''), municipio_dane = nullif(p_municipio_dane, ''), profesion = nullif(btrim(coalesce(p_profesion, '')), ''),
           url = nullif(btrim(coalesce(p_url, '')), ''), fecha_nacimiento = p_fecha_nacimiento, lugar_nacimiento = btrim(p_lugar_nacimiento)
     where id = v_t.id;
    return v_t.id;
  end if;

  if p_documento_tipo not in ('CC', 'CE', 'NIT', 'OTRO') then raise exception 'Elige el tipo de documento.' using errcode = 'check_violation'; end if;
  if char_length(v_doc) < 5 then raise exception 'Escribe el número de documento completo.' using errcode = 'check_violation'; end if;
  if (select count(*) from public.intentos_reclamo where user_id = v_uid and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'Demasiados intentos. Espera un rato antes de volver a probar.' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.terceros where nid_propietario = v_doc) then
    insert into public.intentos_reclamo (user_id, encontrado) values (v_uid, false);
    -- Sin excepción: un raise desharía el intento anotado y el tope por hora no contaría. La app traduce el null.
    return null;
  end if;
  insert into public.terceros (documento_tipo, tid_origen, nid_propietario, nombre, telefonos, direccion, departamento_dane, municipio_dane, correo, profesion, url,
                               persona_juridica, fecha_nacimiento, lugar_nacimiento, cuenta_user_id, observaciones)
  values (p_documento_tipo, p_documento_tipo, v_doc, v_nombre, nullif(btrim(coalesce(p_telefonos, '')), ''), nullif(btrim(coalesce(p_direccion, '')), ''),
          nullif(p_departamento_dane, ''), nullif(p_municipio_dane, ''), (select u.email::text from auth.users u where u.id = v_uid),
          nullif(btrim(coalesce(p_profesion, '')), ''), nullif(btrim(coalesce(p_url, '')), ''), p_documento_tipo = 'NIT', p_fecha_nacimiento, btrim(p_lugar_nacimiento), v_uid,
          'Creado por la persona desde «Afiliarme a FEDEANCO»')
  returning id into v_id;
  return v_id;
end;
$$;
