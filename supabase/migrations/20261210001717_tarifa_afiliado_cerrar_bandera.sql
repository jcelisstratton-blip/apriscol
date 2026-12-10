-- La bandera que permite asignar la tarifa se apaga al terminar, para que no quede encendida el resto de la transacción.
create or replace function public.marcar_tarifa_afiliado(p_finca uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or private.rol_en(p_finca) is distinct from 'propietario' then
    raise exception 'Solo el propietario de la finca puede pedir la tarifa de afiliado.' using errcode = 'insufficient_privilege';
  end if;
  if not exists (select 1 from public.animales a where a.finca_id = p_finca and a.libro_id is not null) then
    return false;
  end if;
  perform set_config('apriscol.asignando_tarifa', 'on', true);
  update public.fincas set tarifa = 'afiliado_fedeanco' where id = p_finca and tarifa = 'estandar';
  perform set_config('apriscol.asignando_tarifa', 'off', true);
  return true;
end;
$$;
