-- Las solicitudes pedidas antes de exigir el soporte lo pueden anexar mientras sigan pendientes.
create function public.anexar_soporte_consecutivos(p_id uuid, p_soporte text) returns void
language plpgsql security definer set search_path = ''
as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  if p_soporte is null or p_soporte !~ ('^' || v_uid::text || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$')
     or not exists (select 1 from storage.objects o where o.bucket_id = 'soportes-consecutivos' and o.name = p_soporte) then
    raise exception 'Adjunta el documento soporte.' using errcode = 'check_violation';
  end if;
  update public.federacion_solicitudes_consecutivos set soporte_ruta = p_soporte
   where id = p_id and solicitante_id = v_uid and aprobada_en is null;
  if not found then raise exception 'Esa solicitud ya no está pendiente.' using errcode = 'check_violation'; end if;
end $$;
revoke execute on function public.anexar_soporte_consecutivos(uuid, text) from public, anon;
grant execute on function public.anexar_soporte_consecutivos(uuid, text) to authenticated;
