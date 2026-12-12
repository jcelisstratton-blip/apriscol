-- Eventos de FEDEANCO para sus afiliados: la federación los publica en `federacion_eventos`; Apriscol solo los muestra y guarda si cada persona se inscribe o no.
create table public.federacion_evento_respuestas (
  evento_id uuid not null references public.federacion_eventos(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  tercero_id uuid references public.terceros(id) on delete set null,
  decision text not null check (decision in ('inscrito','no_interesa')),
  decidido_en timestamptz not null default now(),
  primary key (evento_id, user_id)
);
alter table public.federacion_evento_respuestas enable row level security;
revoke all on public.federacion_evento_respuestas from anon, authenticated;
grant select on public.federacion_evento_respuestas to authenticated;
create policy federacion_evento_respuestas_lectura on public.federacion_evento_respuestas for select to authenticated
  using (user_id = (select auth.uid()) or (select private.es_admin_federacion()) or (select private.es_admin_plataforma()));

create or replace function private.es_afiliado_federacion() returns boolean language sql stable security definer set search_path to ''
as $function$ select private.tercero_afiliado_federacion() is not null $function$;
revoke execute on function private.es_afiliado_federacion() from public, anon;
grant execute on function private.es_afiliado_federacion() to authenticated;

-- Para el menú: si la persona es afiliada y cuántos eventos por venir no ha respondido (la etiqueta «Nuevo»).
create or replace function public.resumen_eventos() returns jsonb language plpgsql stable security definer set search_path to ''
as $function$
declare v_uid uuid := (select auth.uid()); v_nuevos int;
begin
  if v_uid is null or not private.es_afiliado_federacion() then return jsonb_build_object('afiliado', false, 'nuevos', 0); end if;
  select count(*) into v_nuevos from public.federacion_eventos e
   where (e.fecha is null or e.fecha >= (now() at time zone 'America/Bogota')::date)
     and not exists (select 1 from public.federacion_evento_respuestas r where r.evento_id = e.id and r.user_id = v_uid);
  return jsonb_build_object('afiliado', true, 'nuevos', v_nuevos);
end $function$;

-- Los eventos con la respuesta de la persona: primero los que vienen (el más cercano arriba), luego los que ya pasaron.
create or replace function public.eventos_federacion() returns jsonb language plpgsql stable security definer set search_path to ''
as $function$
declare v_uid uuid := (select auth.uid()); v_hoy date := (now() at time zone 'America/Bogota')::date; v_eventos jsonb;
begin
  if v_uid is null or not private.es_afiliado_federacion() then return jsonb_build_object('afiliado', false, 'eventos', '[]'::jsonb); end if;
  select coalesce(jsonb_agg(to_jsonb(x) - 'orden' order by x.orden), '[]'::jsonb) into v_eventos from (
    select e.id, e.nombre, e.fecha, e.descripcion, e.lugar, e.imagen_ruta, r.decision, (e.fecha is not null and e.fecha < v_hoy) as pasado,
           row_number() over (order by (e.fecha is not null and e.fecha < v_hoy), case when e.fecha >= v_hoy or e.fecha is null then e.fecha end, e.fecha desc) as orden
      from public.federacion_eventos e
      left join public.federacion_evento_respuestas r on r.evento_id = e.id and r.user_id = v_uid
     order by orden limit 50) x;
  return jsonb_build_object('afiliado', true, 'eventos', v_eventos);
end $function$;

create or replace function public.responder_evento(p_evento uuid, p_inscribe boolean) returns void language plpgsql security definer set search_path to ''
as $function$
declare v_uid uuid := (select auth.uid()); v_tercero uuid;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  v_tercero := private.tercero_afiliado_federacion();
  if v_tercero is null then raise exception 'Los eventos son para afiliados a FEDEANCO.' using errcode = 'insufficient_privilege'; end if;
  if p_inscribe is null then raise exception 'Elige si te inscribes o no.' using errcode = 'check_violation'; end if;
  if not exists (select 1 from public.federacion_eventos e where e.id = p_evento and (e.fecha is null or e.fecha >= (now() at time zone 'America/Bogota')::date)) then
    raise exception 'Ese evento ya pasó o no existe.' using errcode = 'check_violation';
  end if;
  insert into public.federacion_evento_respuestas (evento_id, user_id, tercero_id, decision)
    values (p_evento, v_uid, v_tercero, case when p_inscribe then 'inscrito' else 'no_interesa' end)
    on conflict (evento_id, user_id) do update set decision = excluded.decision, tercero_id = excluded.tercero_id, decidido_en = now();
end $function$;

revoke execute on function public.resumen_eventos() from public, anon;
revoke execute on function public.eventos_federacion() from public, anon;
revoke execute on function public.responder_evento(uuid, boolean) from public, anon;
grant execute on function public.resumen_eventos() to authenticated;
grant execute on function public.eventos_federacion() to authenticated;
grant execute on function public.responder_evento(uuid, boolean) to authenticated;

create policy federacion_eventos_imagen_lectura_afiliados on storage.objects for select to authenticated
  using (bucket_id = 'eventos-imagenes' and (select private.es_afiliado_federacion()));
