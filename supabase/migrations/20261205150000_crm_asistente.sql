-- CRM del asistente de atención al cliente (el chat de apriscol.shop; después WhatsApp).
--  · Tablas de PLATAFORMA (no son de ninguna finca: sin `finca_id`, fuera de `crear_politicas_finca`), como `pagos` y `libro_genealogico`:
--    RLS activa, solo el superadmin (`plataforma_admins`) las lee y nadie escribe directo: todo pasa por funciones.
--      · `bot_contactos`: una fila por persona que habla con el bot (su celular o su cuenta), estado de seguimiento y constancia del aviso de datos.
--      · `bot_mensajes`: cada pregunta con su respuesta y su resultado. El conteo de preguntas usadas se calcula, no se guarda.
--      · `bot_notas`: notas del superadmin (y las que deja el bot al pasar a una persona).
--  · El bot escribe desde el servidor con la llave secreta (`service_role`): `bot_identificar`, `bot_reservar_pregunta`, `bot_guardar_respuesta`,
--    `bot_pasar_a_persona`. Nada para `anon` ni para `authenticated`.
--  · El superadmin lee y ajusta con funciones que validan `private.es_admin_plataforma()`: `admin_bot_*`.
--  · Cupo (decisión del dueño, 5 dic 2026): sin plan, 5 preguntas en total; con plan, 15 por día calendario de Colombia. «Con plan» = la cuenta
--    vinculada es miembro (cualquier rol) de una finca con el plan al día (vigente, por vencer o en gracia).
--  · Retrocompatible: solo agrega (tablas, funciones y un índice sobre `perfiles`).

-- ───────────────────────── Celular normalizado ─────────────────────────
-- «300 123 4567», «+57 300-123-4567», «573001234567» y «0057…» → «+573001234567». Un número de otro país solo se acepta con «+» o «00».
-- Espejo en `lib/asistente/crm.ts#normalizarCelular` (mismas reglas y casos de prueba).
create function private.normalizar_celular(p text) returns text
language sql immutable set search_path = ''
as $$
  with b as (
    select regexp_replace(coalesce(p, ''), '\D', '', 'g') as n, btrim(coalesce(p, '')) like '+%' as mas
  ), d as (
    select case when n like '00%' then substr(n, 3) else n end as n, (mas or n like '00%') as intl from b
  )
  select case
    when n ~ '^3[0-9]{9}$' and not intl then '+57' || n
    when n ~ '^573[0-9]{9}$' then '+' || n
    when n like '57%' then null
    when intl and n ~ '^[1-9][0-9]{7,14}$' then '+' || n
    else null
  end
  from d;
$$;
-- Es pura (no lee datos), y quien edita su perfil la necesita: el índice de abajo la evalúa en cada cambio de `perfiles`.
revoke execute on function private.normalizar_celular(text) from public, anon;
grant execute on function private.normalizar_celular(text) to authenticated, service_role;

-- Para cruzar el celular que da una persona en el chat con el de las cuentas (Más → Mi celular).
create index perfiles_celular_idx on public.perfiles (private.normalizar_celular(telefono)) where telefono is not null;

-- ───────────────────────── Tablas ─────────────────────────
create table public.bot_contactos (
  id uuid primary key default gen_random_uuid(),
  celular text unique check (celular is null or celular ~ '^\+[1-9][0-9]{7,14}$'),
  -- Cuenta de Apriscol vinculada: por la sesión abierta en el chat, por el celular de su perfil o a mano por el superadmin.
  user_id uuid references auth.users (id) on delete set null,
  vinculo text check (vinculo in ('sesion', 'celular', 'manual')),
  nombre text check (nombre is null or char_length(nombre) between 1 and 120),
  canal_origen text not null check (canal_origen in ('web', 'whatsapp')),
  primera_vez timestamptz not null default now(),
  ultima_vez timestamptz not null default now(),
  estado text not null default 'nuevo' check (estado in ('nuevo', 'en_conversacion', 'con_persona', 'cliente', 'descartado')),
  -- Constancia del aviso de tratamiento de datos que vio la persona al dar su celular. El texto legal está pendiente de revisión (Ley 1581):
  -- aquí solo queda qué versión del aviso se mostró, cuándo y por qué canal.
  aviso_version text check (aviso_version is null or char_length(aviso_version) between 1 and 60),
  aviso_aceptado_en timestamptz,
  aviso_canal text check (aviso_canal is null or aviso_canal in ('web', 'whatsapp')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (celular is not null or user_id is not null),
  check ((user_id is null and vinculo is null) or (user_id is not null and vinculo is not null))
);
create index bot_contactos_ultima_idx on public.bot_contactos (ultima_vez desc, id desc);
create index bot_contactos_user_idx on public.bot_contactos (user_id) where user_id is not null;
create trigger bot_contactos_updated_at before update on public.bot_contactos
  for each row execute function private.set_updated_at();

create table public.bot_mensajes (
  id uuid primary key default gen_random_uuid(),
  contacto_id uuid not null references public.bot_contactos (id) on delete cascade,
  -- La conversación (sesión del chat) a la que pertenece la pregunta: la ficha agrupa por ella.
  conversacion uuid not null,
  canal text not null check (canal in ('web', 'whatsapp')),
  pregunta text not null check (char_length(pregunta) between 1 and 2000),
  respuesta text check (respuesta is null or char_length(respuesta) <= 8000),
  -- pendiente: reservada mientras el bot responde · respondida · sin_cupo: ya no tenía preguntas · error: el bot no pudo responder (no cuenta).
  resultado text not null default 'pendiente' check (resultado in ('pendiente', 'respondida', 'sin_cupo', 'error')),
  error text check (error is null or char_length(error) <= 300),
  client_request_id uuid,
  created_at timestamptz not null default now(),
  respondida_en timestamptz,
  unique (contacto_id, client_request_id)
);
create index bot_mensajes_contacto_idx on public.bot_mensajes (contacto_id, created_at desc, id desc);

create table public.bot_notas (
  id uuid primary key default gen_random_uuid(),
  contacto_id uuid not null references public.bot_contactos (id) on delete cascade,
  texto text not null check (char_length(texto) between 1 and 2000),
  -- null = la dejó el bot (por ejemplo, al pasar el contacto a una persona).
  autor_id uuid references auth.users (id) on delete set null,
  autor_email text not null default '',
  created_at timestamptz not null default now()
);
create index bot_notas_contacto_idx on public.bot_notas (contacto_id, created_at desc);

alter table public.bot_contactos enable row level security;
alter table public.bot_mensajes enable row level security;
alter table public.bot_notas enable row level security;
create policy bot_contactos_superadmin_lee on public.bot_contactos for select to authenticated using ((select private.es_admin_plataforma()));
create policy bot_mensajes_superadmin_lee on public.bot_mensajes for select to authenticated using ((select private.es_admin_plataforma()));
create policy bot_notas_superadmin_lee on public.bot_notas for select to authenticated using ((select private.es_admin_plataforma()));
revoke all on public.bot_contactos, public.bot_mensajes, public.bot_notas from anon, authenticated;
grant select on public.bot_contactos, public.bot_mensajes, public.bot_notas to authenticated;

-- ───────────────────────── Reglas del cupo ─────────────────────────
-- ¿La cuenta es de alguien con plan? Miembro (cualquier rol) de una finca vigente, por vencer o en gracia.
create function private.bot_cuenta_con_plan(p_user uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select p_user is not null and exists (
    select 1 from public.finca_miembros m
     where m.user_id = p_user and private.estado_plan(m.finca_id) in ('vigente', 'por_vencer', 'gracia'));
$$;
revoke execute on function private.bot_cuenta_con_plan(uuid) from public, anon, authenticated;

-- Cupo de un contacto: con plan, 15 por día de Colombia; sin plan, 5 en total. Cuentan las respondidas y las reservadas de los últimos 10 minutos
-- (una pregunta en curso); un error o un «sin cupo» no cuentan. Espejo de los números en `lib/asistente/crm.ts` (TOPE_SIN_PLAN, TOPE_CON_PLAN_DIA).
create function private.bot_cupo(p_contacto uuid)
returns table (con_plan boolean, tope integer, usadas integer, periodo text)
language sql stable security definer set search_path = ''
as $$
  with c as (select private.bot_cuenta_con_plan(bc.user_id) as con_plan from public.bot_contactos bc where bc.id = p_contacto)
  select c.con_plan,
         case when c.con_plan then 15 else 5 end,
         (select count(*)::integer from public.bot_mensajes m
           where m.contacto_id = p_contacto
             and (m.resultado = 'respondida' or (m.resultado = 'pendiente' and m.created_at > now() - interval '10 minutes'))
             and (not c.con_plan or (m.created_at at time zone 'America/Bogota')::date = (now() at time zone 'America/Bogota')::date)),
         case when c.con_plan then 'dia' else 'total' end
    from c;
$$;
revoke execute on function private.bot_cupo(uuid) from public, anon, authenticated;

create function private.bot_estado_json(p_contacto uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'contacto_id', bc.id, 'estado', bc.estado, 'con_plan', q.con_plan, 'tope', q.tope, 'usadas', q.usadas,
    'restantes', greatest(q.tope - q.usadas, 0), 'periodo', q.periodo, 'tiene_celular', bc.celular is not null,
    'aviso_version', bc.aviso_version)
    from public.bot_contactos bc cross join private.bot_cupo(bc.id) q
   where bc.id = p_contacto;
$$;
revoke execute on function private.bot_estado_json(uuid) from public, anon, authenticated;

-- ───────────────────────── Lo que usa el bot (solo service_role) ─────────────────────────
-- Identifica a quien escribe y devuelve su cupo. `p_user` solo lo pasa el servidor con la sesión ya verificada de la persona (el chat de la web con la
-- cuenta abierta): así a un cliente no se le pide nada. Sin sesión, el celular es obligatorio y se cruza con el de las cuentas. `p_aviso_version`: la
-- versión del aviso de datos que se le mostró al pedirle el celular (queda como constancia si cambia).
create function public.bot_identificar(p_canal text, p_celular text default null, p_user uuid default null, p_aviso_version text default null, p_nombre text default null)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_cel text := private.normalizar_celular(p_celular);
  v_id uuid;
  v_user uuid;
  v_vinculo text;
  v_cel_perfil text;
  v_aviso text := nullif(left(btrim(coalesce(p_aviso_version, '')), 60), '');
  v_nombre text := nullif(left(btrim(coalesce(p_nombre, '')), 120), '');
begin
  if p_canal is null or p_canal not in ('web', 'whatsapp') then
    raise exception 'Canal no válido.' using errcode = '22023';
  end if;
  if nullif(btrim(coalesce(p_celular, '')), '') is not null and v_cel is null then
    raise exception 'El celular no es válido.' using errcode = '22023';
  end if;
  if v_cel is null and p_user is null then
    raise exception 'Falta el celular.' using errcode = '22023';
  end if;

  -- 1. Con sesión: el contacto de esa cuenta (el más reciente). Si no hay, el del celular que dio o el de su perfil.
  if p_user is not null then
    if not exists (select 1 from auth.users u where u.id = p_user) then
      raise exception 'Cuenta no encontrada.' using errcode = '22023';
    end if;
    select bc.id into v_id from public.bot_contactos bc where bc.user_id = p_user order by bc.ultima_vez desc limit 1;
    select private.normalizar_celular(p.telefono) into v_cel_perfil from public.perfiles p where p.id = p_user;
    v_cel := coalesce(v_cel, v_cel_perfil);
    v_user := p_user;
    v_vinculo := 'sesion';
  end if;
  if v_id is null and v_cel is not null then
    -- Con sesión, el contacto de ese celular solo se reutiliza si no es de otra cuenta: nunca se toma el contacto (ni la conversación) de otra persona.
    select bc.id into v_id from public.bot_contactos bc
     where bc.celular = v_cel and (p_user is null or bc.user_id is null or bc.user_id = p_user);
    if v_id is null and p_user is not null and exists (select 1 from public.bot_contactos o where o.celular = v_cel) then
      v_cel := null;  -- ese celular ya es el contacto de otra cuenta: esta sesión tiene su propio contacto, sin celular
    end if;
  end if;

  -- 2. Sin sesión: se busca una cuenta con ese celular en su perfil (primero la que tiene una finca con plan al día).
  if v_user is null and v_cel is not null then
    select p.id into v_user from public.perfiles p
     where private.normalizar_celular(p.telefono) = v_cel
     order by private.bot_cuenta_con_plan(p.id) desc, p.created_at
     limit 1;
    if v_user is not null then v_vinculo := 'celular'; end if;
  end if;

  if v_id is null then
    insert into public.bot_contactos (celular, user_id, vinculo, nombre, canal_origen, aviso_version, aviso_aceptado_en, aviso_canal)
    values (v_cel, v_user, v_vinculo, v_nombre, p_canal, v_aviso, case when v_aviso is not null then now() end, case when v_aviso is not null then p_canal end)
    on conflict (celular) do nothing
    returning id into v_id;
    if v_id is null then  -- otra llamada lo creó en el mismo instante
      select bc.id into v_id from public.bot_contactos bc where bc.celular = v_cel;
    end if;
  end if;

  update public.bot_contactos bc set
    ultima_vez = now(),
    nombre = coalesce(bc.nombre, v_nombre),
    -- El celular se completa si faltaba y nadie más lo tiene.
    celular = coalesce(bc.celular, case when v_cel is not null and not exists (select 1 from public.bot_contactos o where o.celular = v_cel and o.id <> bc.id) then v_cel end),
    -- Una cuenta solo se pone si el contacto no tenía ninguna (nunca se cambia la de otra persona). Un vínculo manual del superadmin no se pisa; si la
    -- cuenta es la misma y ahora llega con sesión, el vínculo pasa a «sesion».
    user_id = case when bc.user_id is null and bc.vinculo is distinct from 'manual' then v_user else bc.user_id end,
    vinculo = case when bc.vinculo = 'manual' then bc.vinculo
                   when bc.user_id is null and v_user is not null then v_vinculo
                   when bc.user_id = v_user and v_vinculo = 'sesion' then 'sesion'
                   else bc.vinculo end,
    aviso_version = case when v_aviso is not null and v_aviso is distinct from bc.aviso_version then v_aviso else bc.aviso_version end,
    aviso_aceptado_en = case when v_aviso is not null and v_aviso is distinct from bc.aviso_version then now() else bc.aviso_aceptado_en end,
    aviso_canal = case when v_aviso is not null and v_aviso is distinct from bc.aviso_version then p_canal else bc.aviso_canal end
   where bc.id = v_id;

  -- Quien tiene plan queda marcado como cliente (si su seguimiento todavía estaba al comienzo).
  update public.bot_contactos bc set estado = 'cliente'
   where bc.id = v_id and bc.estado in ('nuevo', 'en_conversacion') and private.bot_cuenta_con_plan(bc.user_id);

  return private.bot_estado_json(v_id);
end;
$$;

-- Reserva una pregunta antes de llamar a la IA: comprueba el cupo y la deja «pendiente». Si ya no tiene cupo queda anotada como «sin_cupo» (para el
-- control) y `permitida` sale en falso: el bot responde con el mensaje de tope, sin gastar IA. Idempotente por `p_client_request_id` (un doble envío
-- devuelve la misma reserva). Bloquea la fila del contacto: dos preguntas simultáneas no se saltan el tope.
create function public.bot_reservar_pregunta(p_contacto uuid, p_conversacion uuid, p_canal text, p_pregunta text, p_client_request_id uuid default null)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_previo public.bot_mensajes;
  v_cupo record;
  v_id uuid;
  v_permitida boolean;
  v_pregunta text := left(btrim(coalesce(p_pregunta, '')), 2000);
begin
  if p_canal is null or p_canal not in ('web', 'whatsapp') then
    raise exception 'Canal no válido.' using errcode = '22023';
  end if;
  if v_pregunta = '' or p_conversacion is null then
    raise exception 'Falta la pregunta.' using errcode = '22023';
  end if;
  perform 1 from public.bot_contactos where id = p_contacto for update;
  if not found then
    raise exception 'Contacto no encontrado.' using errcode = '22023';
  end if;

  if p_client_request_id is not null then
    select * into v_previo from public.bot_mensajes where contacto_id = p_contacto and client_request_id = p_client_request_id;
    if found then
      return private.bot_estado_json(p_contacto) || jsonb_build_object('mensaje_id', v_previo.id, 'permitida', v_previo.resultado in ('pendiente', 'respondida'), 'repetida', true);
    end if;
  end if;

  select * into v_cupo from private.bot_cupo(p_contacto);
  v_permitida := v_cupo.usadas < v_cupo.tope;
  insert into public.bot_mensajes (contacto_id, conversacion, canal, pregunta, resultado, client_request_id)
  values (p_contacto, p_conversacion, p_canal, v_pregunta, case when v_permitida then 'pendiente' else 'sin_cupo' end, p_client_request_id)
  returning id into v_id;

  update public.bot_contactos set ultima_vez = now(), estado = case when estado = 'nuevo' then 'en_conversacion' else estado end
   where id = p_contacto;

  return private.bot_estado_json(p_contacto) || jsonb_build_object('mensaje_id', v_id, 'permitida', v_permitida, 'repetida', false);
end;
$$;

-- Guarda la respuesta del bot (o el error, que devuelve la pregunta al cupo). Solo sobre una pregunta todavía pendiente.
create function public.bot_guardar_respuesta(p_mensaje uuid, p_respuesta text, p_error text default null) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  update public.bot_mensajes set
    respuesta = case when p_error is null then left(p_respuesta, 8000) end,
    resultado = case when p_error is null and nullif(btrim(coalesce(p_respuesta, '')), '') is not null then 'respondida' else 'error' end,
    error = case when p_error is not null then left(p_error, 300) when nullif(btrim(coalesce(p_respuesta, '')), '') is null then 'Respuesta vacía.' end,
    respondida_en = now()
   where id = p_mensaje and resultado = 'pendiente';
  return found;
end;
$$;

-- El bot no pudo resolver o la persona pidió hablar con alguien: el contacto queda «con una persona» y una nota explica por qué.
create function public.bot_pasar_a_persona(p_contacto uuid, p_motivo text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.bot_contactos set estado = 'con_persona', ultima_vez = now() where id = p_contacto;
  if not found then
    raise exception 'Contacto no encontrado.' using errcode = '22023';
  end if;
  insert into public.bot_notas (contacto_id, texto)
  values (p_contacto, left('El asistente lo pasó a una persona: ' || coalesce(nullif(btrim(p_motivo), ''), 'sin motivo'), 2000));
end;
$$;

revoke execute on function public.bot_identificar(text, text, uuid, text, text) from public, anon, authenticated;
revoke execute on function public.bot_reservar_pregunta(uuid, uuid, text, text, uuid) from public, anon, authenticated;
revoke execute on function public.bot_guardar_respuesta(uuid, text, text) from public, anon, authenticated;
revoke execute on function public.bot_pasar_a_persona(uuid, text) from public, anon, authenticated;
grant execute on function public.bot_identificar(text, text, uuid, text, text) to service_role;
grant execute on function public.bot_reservar_pregunta(uuid, uuid, text, text, uuid) to service_role;
grant execute on function public.bot_guardar_respuesta(uuid, text, text) to service_role;
grant execute on function public.bot_pasar_a_persona(uuid, text) to service_role;

-- ───────────────────────── El superadmin (panel /admin/asistente) ─────────────────────────
create function private.exigir_admin_plataforma() returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not private.es_admin_plataforma() then
    raise exception 'Solo el administrador de la plataforma puede ver esto.' using errcode = 'insufficient_privilege';
  end if;
end;
$$;
revoke execute on function private.exigir_admin_plataforma() from public, anon, authenticated;

-- Cuántos contactos hay en cada estado (para las tarjetas de filtro) y cuántas preguntas se hicieron hoy.
create function public.admin_bot_resumen() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.exigir_admin_plataforma();
  return jsonb_build_object(
    'total', (select count(*) from public.bot_contactos),
    'por_estado', coalesce((select jsonb_object_agg(estado, n) from (select estado, count(*) as n from public.bot_contactos group by estado) e), '{}'::jsonb),
    'preguntas_hoy', (select count(*) from public.bot_mensajes m where (m.created_at at time zone 'America/Bogota')::date = (now() at time zone 'America/Bogota')::date
                        and m.resultado <> 'sin_cupo'));
end;
$$;

-- Lista paginada: búsqueda por celular (solo sus dígitos), nombre o correo de la cuenta; filtro opcional por estado. Lo más reciente arriba.
create function public.admin_bot_contactos(p_buscar text default null, p_estado text default null, p_desde integer default 0, p_cantidad integer default 20)
returns table (id uuid, celular text, nombre text, canal_origen text, primera_vez timestamptz, ultima_vez timestamptz, estado text, cuenta_email text,
               vinculo text, con_plan boolean, preguntas integer, total bigint)
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_t text := lower(btrim(coalesce(p_buscar, '')));
  v_dig text := regexp_replace(coalesce(p_buscar, ''), '\D', '', 'g');
begin
  perform private.exigir_admin_plataforma();
  return query
  select bc.id, bc.celular, bc.nombre, bc.canal_origen, bc.primera_vez, bc.ultima_vez, bc.estado, coalesce(u.email::text, ''), bc.vinculo,
         private.bot_cuenta_con_plan(bc.user_id),
         (select count(*)::integer from public.bot_mensajes m where m.contacto_id = bc.id and m.resultado = 'respondida'),
         count(*) over ()
    from public.bot_contactos bc
    left join auth.users u on u.id = bc.user_id
   where (p_estado is null or bc.estado = p_estado)
     and (v_t = ''
          or (length(v_dig) >= 3 and position(v_dig in coalesce(bc.celular, '')) > 0)
          or position(v_t in lower(coalesce(bc.nombre, '') || ' ' || coalesce(u.email::text, ''))) > 0)
   order by bc.ultima_vez desc, bc.id desc
   offset greatest(coalesce(p_desde, 0), 0) limit least(greatest(coalesce(p_cantidad, 20), 1), 100);
end;
$$;

-- Ficha de un contacto en un solo jsonb: datos, cuenta vinculada con sus fincas, cupo de hoy y notas (las más recientes primero).
create function public.admin_bot_contacto(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare v jsonb;
begin
  perform private.exigir_admin_plataforma();
  select jsonb_build_object(
      'id', bc.id, 'celular', bc.celular, 'nombre', bc.nombre, 'canal_origen', bc.canal_origen, 'primera_vez', bc.primera_vez, 'ultima_vez', bc.ultima_vez,
      'estado', bc.estado, 'vinculo', bc.vinculo, 'aviso_version', bc.aviso_version, 'aviso_aceptado_en', bc.aviso_aceptado_en, 'aviso_canal', bc.aviso_canal,
      'cupo', (select jsonb_build_object('con_plan', q.con_plan, 'tope', q.tope, 'usadas', q.usadas, 'periodo', q.periodo) from private.bot_cupo(bc.id) q),
      'preguntas', (select count(*) from public.bot_mensajes m where m.contacto_id = bc.id and m.resultado = 'respondida'),
      'cuenta', case when bc.user_id is null then null else (
        select jsonb_build_object('email', coalesce(u.email::text, ''), 'nombre', coalesce(p.nombre, ''), 'celular', p.telefono,
          'fincas', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'nombre', f.nombre, 'rol', m.rol, 'plan', f.plan, 'estado', private.estado_plan(f.id)) order by f.nombre)
                                from public.finca_miembros m join public.fincas f on f.id = m.finca_id where m.user_id = bc.user_id), '[]'::jsonb))
          from auth.users u left join public.perfiles p on p.id = u.id where u.id = bc.user_id) end,
      'notas', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'texto', n.texto, 'autor_email', n.autor_email, 'del_bot', n.autor_id is null and n.autor_email = '', 'created_at', n.created_at)
                                          order by n.created_at desc)
                           from public.bot_notas n where n.contacto_id = bc.id), '[]'::jsonb))
    into v
    from public.bot_contactos bc where bc.id = p_id;
  return v;
end;
$$;

-- Las preguntas de un contacto, de la más reciente a la más antigua, por tramos. `inicio_conversacion`: es la primera pregunta de su conversación
-- (la ficha dibuja ahí la marca «Empezó la conversación»).
create function public.admin_bot_mensajes(p_contacto uuid, p_desde integer default 0, p_cantidad integer default 20)
returns table (id uuid, conversacion uuid, canal text, pregunta text, respuesta text, resultado text, error text, created_at timestamptz, respondida_en timestamptz,
               inicio_conversacion boolean, total bigint)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.exigir_admin_plataforma();
  return query
  select x.id, x.conversacion, x.canal, x.pregunta, x.respuesta, x.resultado, x.error, x.created_at, x.respondida_en, x.inicio, x.total
    from (
      select m.*, row_number() over (partition by m.conversacion order by m.created_at, m.id) = 1 as inicio, count(*) over () as total
        from public.bot_mensajes m
       where m.contacto_id = p_contacto
    ) x
   order by x.created_at desc, x.id desc
   offset greatest(coalesce(p_desde, 0), 0) limit least(greatest(coalesce(p_cantidad, 20), 1), 100);
end;
$$;

create function public.admin_bot_cambiar_estado(p_id uuid, p_estado text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.exigir_admin_plataforma();
  if p_estado is null or p_estado not in ('nuevo', 'en_conversacion', 'con_persona', 'cliente', 'descartado') then
    raise exception 'Estado no válido.' using errcode = '22023';
  end if;
  update public.bot_contactos set estado = p_estado where id = p_id;
  if not found then
    raise exception 'Contacto no encontrado.' using errcode = '22023';
  end if;
end;
$$;

create function public.admin_bot_agregar_nota(p_id uuid, p_texto text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare v_id uuid;
begin
  perform private.exigir_admin_plataforma();
  if nullif(btrim(coalesce(p_texto, '')), '') is null then
    raise exception 'Escribe la nota.' using errcode = '22023';
  end if;
  insert into public.bot_notas (contacto_id, texto, autor_id, autor_email)
  select bc.id, left(btrim(p_texto), 2000), auth.uid(), coalesce((select u.email::text from auth.users u where u.id = auth.uid()), '')
    from public.bot_contactos bc where bc.id = p_id
  returning id into v_id;
  if v_id is null then
    raise exception 'Contacto no encontrado.' using errcode = '22023';
  end if;
  return v_id;
end;
$$;

-- Vincula el contacto a una cuenta por su correo (vínculo manual, que el bot no pisa) o lo desvincula con `p_correo` vacío.
create function public.admin_bot_vincular(p_id uuid, p_correo text) returns void
language plpgsql security definer set search_path = ''
as $$
declare v_user uuid;
begin
  perform private.exigir_admin_plataforma();
  if nullif(btrim(coalesce(p_correo, '')), '') is null then
    update public.bot_contactos set user_id = null, vinculo = null where id = p_id and celular is not null;
    if not found then
      raise exception 'No se puede desvincular un contacto que no tiene celular.' using errcode = '22023';
    end if;
    return;
  end if;
  select u.id into v_user from auth.users u where lower(u.email) = lower(btrim(p_correo));
  if v_user is null then
    raise exception 'No hay ninguna cuenta con ese correo.' using errcode = '22023';
  end if;
  update public.bot_contactos set user_id = v_user, vinculo = 'manual' where id = p_id;
  if not found then
    raise exception 'Contacto no encontrado.' using errcode = '22023';
  end if;
end;
$$;

revoke execute on function public.admin_bot_resumen() from public, anon;
revoke execute on function public.admin_bot_contactos(text, text, integer, integer) from public, anon;
revoke execute on function public.admin_bot_contacto(uuid) from public, anon;
revoke execute on function public.admin_bot_mensajes(uuid, integer, integer) from public, anon;
revoke execute on function public.admin_bot_cambiar_estado(uuid, text) from public, anon;
revoke execute on function public.admin_bot_agregar_nota(uuid, text) from public, anon;
revoke execute on function public.admin_bot_vincular(uuid, text) from public, anon;
grant execute on function public.admin_bot_resumen() to authenticated;
grant execute on function public.admin_bot_contactos(text, text, integer, integer) to authenticated;
grant execute on function public.admin_bot_contacto(uuid) to authenticated;
grant execute on function public.admin_bot_mensajes(uuid, integer, integer) to authenticated;
grant execute on function public.admin_bot_cambiar_estado(uuid, text) to authenticated;
grant execute on function public.admin_bot_agregar_nota(uuid, text) to authenticated;
grant execute on function public.admin_bot_vincular(uuid, text) to authenticated;
