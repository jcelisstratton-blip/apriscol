-- Los animales que ya están en el libro genealógico de la federación (animales.libro_id) ya le pertenecen: no se solicita su registro. Solo aplica a animales nuevos (nacimientos y altas individuales).
create or replace function private.solicitudes_registro_federacion_guardia()
 returns trigger language plpgsql security definer set search_path to ''
as $function$
begin
  if tg_op = 'INSERT' then
    if exists (select 1 from public.animales a where a.id = new.animal_id and a.libro_id is not null) then
      raise exception 'Este animal ya está en el libro genealógico de la federación: no necesita solicitud';
    end if;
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
-- La tabla anterior (autorizaciones, 0 filas) ya no se usa.
drop table public.autorizaciones_federacion;
drop function if exists private.autorizaciones_federacion_guardia();
