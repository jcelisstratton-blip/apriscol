-- Soporte de pago de quien pide afiliarse a FEDEANCO sin que su correo esté en `terceros` (todavía no hay `afiliaciones_federacion` para esa persona).
-- El archivo va al bucket `comprobantes-pago`, carpeta de la persona; aquí queda solo el registro. Lo escribe la función; el equipo lo lee.
create table public.solicitudes_afiliacion_soporte (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  ruta       text not null unique,
  estado     text not null default 'enviado' check (estado in ('enviado', 'aprobado', 'rechazado')),
  created_at timestamptz not null default now()
);
create index solicitudes_afiliacion_soporte_user_idx on public.solicitudes_afiliacion_soporte (user_id, created_at desc);
comment on table public.solicitudes_afiliacion_soporte is 'Soporte de pago enviado por quien se afilia a FEDEANCO desde «Afiliarme» sin estar en terceros. La persona ve lo suyo; el superadmin, todo. Solo escribe la función enviar_soporte_afiliacion.';

alter table public.solicitudes_afiliacion_soporte enable row level security;
revoke all on public.solicitudes_afiliacion_soporte from anon, authenticated;
grant select on public.solicitudes_afiliacion_soporte to authenticated;
create policy solicitudes_afiliacion_soporte_select on public.solicitudes_afiliacion_soporte for select to authenticated
  using (user_id = (select auth.uid()) or (select private.es_admin_plataforma()));

-- Subir el archivo a su carpeta (máximo 5 archivos por persona, para que no se llene el bucket).
create policy comprobantes_pago_subir_solicitud on storage.objects for insert to authenticated
  with check (
    bucket_id = 'comprobantes-pago'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select count(*) from storage.objects o where o.bucket_id = 'comprobantes-pago' and (storage.foldername(o.name))[1] = (select auth.uid())::text) < 5
  );

create function public.enviar_soporte_afiliacion(p_ruta text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege';
  end if;
  if p_ruta is null or p_ruta !~ ('^' || v_uid::text || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$') then
    raise exception 'El soporte no es válido. Súbelo de nuevo.' using errcode = 'check_violation';
  end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'comprobantes-pago' and o.name = p_ruta) then
    raise exception 'No encontramos el archivo del soporte. Súbelo de nuevo.' using errcode = 'check_violation';
  end if;
  insert into public.solicitudes_afiliacion_soporte (user_id, ruta) values (v_uid, p_ruta) on conflict (ruta) do nothing;
end;
$$;
revoke execute on function public.enviar_soporte_afiliacion(text) from public, anon;
grant execute on function public.enviar_soporte_afiliacion(text) to authenticated;
