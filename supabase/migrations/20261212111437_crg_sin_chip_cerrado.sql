-- Ningún nacido va sin chip: la firma anterior de `solicitar_crg` solo avisa a quien tenga la pantalla vieja abierta.
create or replace function public.solicitar_crg(p_parto uuid, p_animal uuid, p_consecutivos integer[], p_version text)
 returns jsonb language plpgsql set search_path to ''
as $function$
begin
  raise exception 'Para solicitar el CRG ahora se elige el chip del nacido. Actualiza la página.' using errcode = 'check_violation';
end;
$function$;
