-- FEDEANCO aprueba en federacion_aprobaciones_afiliacion, pero la app (y soporte_afiliacion_aprobado) leen solicitudes_afiliacion_soporte.estado:
-- la aprobación de la federación deja la solicitud «aprobado». Solo pasa de «enviado» (un rechazo del equipo no se pisa).
create function private.aprobacion_federacion_marca_soporte() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.solicitudes_afiliacion_soporte
     set estado = 'aprobado', motivo_rechazo = null, revisado_en = new.aprobada_en, revisado_por = new.aprobada_por
   where id = new.afiliacion_id and estado = 'enviado';
  return new;
end;
$$;
revoke execute on function private.aprobacion_federacion_marca_soporte() from public, anon, authenticated;

create trigger federacion_aprobacion_marca_soporte
  after insert on public.federacion_aprobaciones_afiliacion
  for each row execute function private.aprobacion_federacion_marca_soporte();

-- Las que la federación ya aprobó antes de este disparador.
update public.solicitudes_afiliacion_soporte s
   set estado = 'aprobado', revisado_en = a.aprobada_en, revisado_por = a.aprobada_por
  from public.federacion_aprobaciones_afiliacion a
 where a.afiliacion_id = s.id and s.estado = 'enviado';
