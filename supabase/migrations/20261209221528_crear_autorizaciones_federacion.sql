-- Autorización del propietario para compartir con una federación (FEDEANCO).
-- animal_id nulo = toda la finca. Una autorización no se edita ni se borra: se revoca.
create table public.autorizaciones_federacion (
  id uuid primary key default gen_random_uuid(),
  finca_id uuid not null references public.fincas(id) on delete cascade,
  animal_id uuid references public.animales(id) on delete cascade,
  federacion text not null default 'FEDEANCO',
  finalidad text not null default 'Control productivo y registro genealógico',
  version_politica text,
  autorizado_por uuid not null default auth.uid(),
  autorizado_en timestamptz not null default now(),
  revocado_por uuid,
  revocado_en timestamptz,
  created_at timestamptz not null default now()
);
comment on table public.autorizaciones_federacion is 'Autorización del propietario para compartir con una federación (FEDEANCO). animal_id nulo = toda la finca. Se revoca con revocado_en, no se borra.';

create unique index autorizaciones_federacion_activa_uq
  on public.autorizaciones_federacion (finca_id, coalesce(animal_id, '00000000-0000-0000-0000-000000000000'::uuid), federacion)
  where revocado_en is null;
create index autorizaciones_federacion_finca_idx on public.autorizaciones_federacion (finca_id);
create index autorizaciones_federacion_animal_idx on public.autorizaciones_federacion (animal_id) where animal_id is not null;

create or replace function private.autorizaciones_federacion_guardia()
 returns trigger language plpgsql security definer set search_path to ''
as $function$
begin
  if tg_op = 'INSERT' then
    if new.animal_id is not null and not exists (
      select 1 from public.animales a where a.id = new.animal_id and a.finca_id = new.finca_id) then
      raise exception 'El animal no pertenece a la finca';
    end if;
    new.autorizado_por := coalesce(auth.uid(), new.autorizado_por);
    new.autorizado_en := now();
    new.revocado_por := null; new.revocado_en := null;
  else
    if new.finca_id is distinct from old.finca_id or new.animal_id is distinct from old.animal_id
       or new.federacion is distinct from old.federacion or new.finalidad is distinct from old.finalidad
       or new.version_politica is distinct from old.version_politica
       or new.autorizado_por is distinct from old.autorizado_por or new.autorizado_en is distinct from old.autorizado_en then
      raise exception 'Una autorización solo se puede revocar, no editar';
    end if;
    if old.revocado_en is not null then
      raise exception 'La autorización ya está revocada';
    end if;
    new.revocado_en := now();
    new.revocado_por := auth.uid();
  end if;
  return new;
end $function$;

create trigger autorizaciones_federacion_guardia
  before insert or update on public.autorizaciones_federacion
  for each row execute function private.autorizaciones_federacion_guardia();

alter table public.autorizaciones_federacion enable row level security;

create policy autorizaciones_federacion_select on public.autorizaciones_federacion
  for select using ((select private.puede_gestionar(finca_id)) or private.es_admin_plataforma());
create policy autorizaciones_federacion_insert on public.autorizaciones_federacion
  for insert with check ((select private.puede_gestionar(finca_id)));
create policy autorizaciones_federacion_update on public.autorizaciones_federacion
  for update using ((select private.puede_gestionar(finca_id)))
  with check ((select private.puede_gestionar(finca_id)));

revoke all on public.autorizaciones_federacion from anon;
revoke delete on public.autorizaciones_federacion from authenticated;
