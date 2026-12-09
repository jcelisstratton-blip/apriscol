-- Llave compuesta (animal_id, finca_id): un animal solo puede autorizarse en su propia finca (regla 2 del repo).
-- Se agrega antes de quitar nada (retrocompatible); la llave simple anterior queda como respaldo.
alter table public.autorizaciones_federacion
  add constraint autorizaciones_federacion_animal_finca_fk
  foreign key (animal_id, finca_id) references public.animales (id, finca_id) on delete cascade;

-- Lectura por conjunto (regla 3): cualquier miembro de la finca ve si se comparte; escribir sigue siendo de propietario y administrador.
alter policy autorizaciones_federacion_select on public.autorizaciones_federacion
  to authenticated
  using (finca_id in (select private.fincas_miembro()) or private.es_admin_plataforma());
alter policy autorizaciones_federacion_insert on public.autorizaciones_federacion to authenticated;
alter policy autorizaciones_federacion_update on public.autorizaciones_federacion to authenticated;

-- La pertenencia del animal a la finca ya la garantiza la llave compuesta.
create or replace function private.autorizaciones_federacion_guardia()
 returns trigger language plpgsql security definer set search_path to ''
as $function$
begin
  if tg_op = 'INSERT' then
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

revoke execute on function private.autorizaciones_federacion_guardia() from public, anon;
