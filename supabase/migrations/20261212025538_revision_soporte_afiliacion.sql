-- El equipo revisa el soporte de pago de «Afiliarme a FEDEANCO» (`solicitudes_afiliacion_soporte`): lo ve, lo aprueba o lo rechaza con un motivo.
-- Retrocompatible: solo agrega columnas y funciones. Quien envió consulta su estado con su propia política de lectura (ya existe).
alter table public.solicitudes_afiliacion_soporte
  add column motivo_rechazo text check (motivo_rechazo is null or char_length(motivo_rechazo) between 5 and 300),
  add column revisado_en timestamptz,
  add column revisado_por uuid references auth.users (id) on delete set null;

create function public.admin_listar_soportes_afiliacion() returns table (
  id uuid, correo text, nombre text, estado text, ruta text, motivo_rechazo text, created_at timestamptz, revisado_en timestamptz
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not private.es_admin_plataforma() then
    raise exception 'Solo el equipo de Apriscol puede ver esto.' using errcode = 'insufficient_privilege';
  end if;
  return query
    select s.id, u.email::text, p.nombre::text, s.estado, s.ruta, s.motivo_rechazo, s.created_at, s.revisado_en
      from public.solicitudes_afiliacion_soporte s
      join auth.users u on u.id = s.user_id
      left join public.perfiles p on p.id = s.user_id
     order by (s.estado = 'enviado') desc, s.created_at desc
     limit 200;
end;
$$;
revoke execute on function public.admin_listar_soportes_afiliacion() from public, anon;
grant execute on function public.admin_listar_soportes_afiliacion() to authenticated;

create function public.admin_resolver_soporte_afiliacion(p_id uuid, p_aprobar boolean, p_motivo text default null) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_s public.solicitudes_afiliacion_soporte%rowtype;
  v_motivo text := btrim(coalesce(p_motivo, ''));
begin
  if not private.es_admin_plataforma() then
    raise exception 'Solo el administrador de la plataforma puede hacer esto.' using errcode = 'insufficient_privilege';
  end if;
  if not p_aprobar and (char_length(v_motivo) < 5 or char_length(v_motivo) > 300) then
    raise exception 'Escribe el motivo (entre 5 y 300 caracteres).';
  end if;
  select * into v_s from public.solicitudes_afiliacion_soporte where id = p_id for update;
  if not found or v_s.estado <> 'enviado' then
    raise exception 'Este soporte ya fue revisado o no existe.';
  end if;
  update public.solicitudes_afiliacion_soporte
     set estado = case when p_aprobar then 'aprobado' else 'rechazado' end,
         motivo_rechazo = case when p_aprobar then null else v_motivo end,
         revisado_en = now(), revisado_por = (select auth.uid())
   where id = v_s.id;
  perform private.auditar(case when p_aprobar then 'soporte_afiliacion_aprobado' else 'soporte_afiliacion_rechazado' end, null,
                          jsonb_build_object('soporte', v_s.id, 'motivo', nullif(v_motivo, '')));
end;
$$;
revoke execute on function public.admin_resolver_soporte_afiliacion(uuid, boolean, text) from public, anon;
grant execute on function public.admin_resolver_soporte_afiliacion(uuid, boolean, text) to authenticated;
