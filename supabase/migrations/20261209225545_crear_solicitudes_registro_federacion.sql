-- Solicitud de registro con una federación (FEDEANCO): el criador pide, un empleado de la federación visita al animal y decide.
-- Solo al aprobarse (chip puesto y registro genealógico emitido) la federación ve al animal. La aprobación es definitiva: no se revoca.
create table public.solicitudes_registro_federacion (
  id uuid primary key default gen_random_uuid(),
  finca_id uuid not null references public.fincas(id) on delete cascade,
  animal_id uuid not null,
  federacion text not null default 'FEDEANCO',
  finalidad text not null default 'Control productivo y registro genealógico',
  version_politica text,
  estado text not null default 'solicitado' check (estado in ('solicitado','en_visita','con_observaciones','aprobado')),
  solicitado_por uuid not null default auth.uid(),
  solicitado_en timestamptz not null default now(),
  chip text,
  numero_registro text,
  aprobado_en timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint solicitudes_registro_federacion_animal_finca_fk
    foreign key (animal_id, finca_id) references public.animales (id, finca_id),
  constraint solicitudes_registro_federacion_unica unique (animal_id, federacion),
  constraint solicitudes_registro_federacion_aprobado_ck
    check ((estado = 'aprobado') = (chip is not null and numero_registro is not null and aprobado_en is not null))
);
comment on table public.solicitudes_registro_federacion is 'Solicitud del criador para registrar un animal con la federación. Se comparte solo al quedar aprobada; la aprobación es definitiva. Una fila por animal y federación: tras observaciones se vuelve a pedir revisión sobre la misma fila.';

create table public.visitas_registro_federacion (
  id uuid primary key default gen_random_uuid(),
  solicitud_id uuid not null references public.solicitudes_registro_federacion(id),
  finca_id uuid not null references public.fincas(id) on delete cascade,
  resultado text not null check (resultado in ('observaciones','aprobado')),
  observaciones text,
  verificador text,
  visitado_en timestamptz not null default now(),
  created_at timestamptz not null default now(),
  check (resultado <> 'observaciones' or nullif(btrim(observaciones), '') is not null)
);
comment on table public.visitas_registro_federacion is 'Historial de visitas de verificación de la federación a un animal solicitado: qué observó y cuándo. Solo se agrega; la escribe la federación (hoy el superadmin).';

create index solicitudes_registro_federacion_finca_idx on public.solicitudes_registro_federacion (finca_id);
create index visitas_registro_federacion_solicitud_idx on public.visitas_registro_federacion (solicitud_id);
create index visitas_registro_federacion_finca_idx on public.visitas_registro_federacion (finca_id);

create or replace function private.solicitudes_registro_federacion_guardia()
 returns trigger language plpgsql security definer set search_path to ''
as $function$
begin
  if tg_op = 'INSERT' then
    new.estado := 'solicitado';
    new.solicitado_por := coalesce(auth.uid(), new.solicitado_por);
    new.solicitado_en := now();
    new.chip := null; new.numero_registro := null; new.aprobado_en := null;
    return new;
  end if;
  if old.estado = 'aprobado' then
    raise exception 'La aprobación es definitiva: no se puede cambiar';
  end if;
  if new.finca_id is distinct from old.finca_id or new.animal_id is distinct from old.animal_id
     or new.federacion is distinct from old.federacion or new.finalidad is distinct from old.finalidad
     or new.version_politica is distinct from old.version_politica
     or new.solicitado_por is distinct from old.solicitado_por or new.solicitado_en is distinct from old.solicitado_en then
    raise exception 'Una solicitud no se edita';
  end if;
  if private.es_admin_plataforma() then
    if not ((old.estado = 'solicitado' and new.estado = 'en_visita')
         or (old.estado = 'en_visita' and new.estado in ('con_observaciones','aprobado'))) then
      raise exception 'Cambio de estado no permitido: % a %', old.estado, new.estado;
    end if;
    if new.estado = 'aprobado' then new.aprobado_en := now(); end if;
  else
    -- El criador solo puede pedir una nueva revisión cuando hubo observaciones.
    if not (old.estado = 'con_observaciones' and new.estado = 'solicitado') then
      raise exception 'Solo puedes pedir una nueva revisión cuando la federación dejó observaciones';
    end if;
    if new.chip is distinct from old.chip or new.numero_registro is distinct from old.numero_registro then
      raise exception 'El chip y el registro los asigna la federación';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $function$;
revoke execute on function private.solicitudes_registro_federacion_guardia() from public, anon;

create trigger solicitudes_registro_federacion_guardia
  before insert or update on public.solicitudes_registro_federacion
  for each row execute function private.solicitudes_registro_federacion_guardia();

create or replace function private.visitas_registro_federacion_guardia()
 returns trigger language plpgsql security definer set search_path to ''
as $function$
begin
  if tg_op <> 'INSERT' then
    raise exception 'Una visita no se edita ni se borra';
  end if;
  if not exists (select 1 from public.solicitudes_registro_federacion s where s.id = new.solicitud_id and s.finca_id = new.finca_id) then
    raise exception 'La visita no corresponde a esa finca';
  end if;
  return new;
end $function$;
revoke execute on function private.visitas_registro_federacion_guardia() from public, anon;

create trigger visitas_registro_federacion_guardia
  before insert or update or delete on public.visitas_registro_federacion
  for each row execute function private.visitas_registro_federacion_guardia();

alter table public.solicitudes_registro_federacion enable row level security;
alter table public.visitas_registro_federacion enable row level security;

create policy solicitudes_registro_federacion_select on public.solicitudes_registro_federacion
  for select to authenticated
  using (finca_id in (select private.fincas_miembro()) or private.es_admin_plataforma());
create policy solicitudes_registro_federacion_insert on public.solicitudes_registro_federacion
  for insert to authenticated with check ((select private.puede_gestionar(finca_id)));
create policy solicitudes_registro_federacion_update on public.solicitudes_registro_federacion
  for update to authenticated
  using ((select private.puede_gestionar(finca_id)) or private.es_admin_plataforma())
  with check ((select private.puede_gestionar(finca_id)) or private.es_admin_plataforma());

create policy visitas_registro_federacion_select on public.visitas_registro_federacion
  for select to authenticated
  using (finca_id in (select private.fincas_miembro()) or private.es_admin_plataforma());
create policy visitas_registro_federacion_insert on public.visitas_registro_federacion
  for insert to authenticated with check (private.es_admin_plataforma());

revoke all on public.solicitudes_registro_federacion, public.visitas_registro_federacion from anon;
revoke delete, truncate, references, trigger on public.solicitudes_registro_federacion, public.visitas_registro_federacion from authenticated;
revoke update on public.visitas_registro_federacion from authenticated;
