-- Tarifa de afiliado a FEDEANCO: el plan sigue siendo Hacienda (todo incluido), pero la finca paga US$ 20 al mes en lugar de US$ 72.
--  · fincas.tarifa: 'estandar' (por defecto) o 'afiliado_fedeanco'. Solo cambia por `marcar_tarifa_afiliado`, no desde el navegador.
--  · marcar_tarifa_afiliado(finca): la llama el propietario justo después de traer sus animales del libro genealógico (que ya exige documento
--    + microchip). Se valida AQUÍ, en la base, que la finca tenga al menos un animal traído del libro (animales.libro_id): sin eso no hay tarifa.
--  · Retrocompatible: columna nueva con valor por defecto; ninguna finca existente cambia.

alter table public.fincas add column tarifa text not null default 'estandar' check (tarifa in ('estandar', 'afiliado_fedeanco'));

create function private.fincas_tarifa_guard() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.tarifa := 'estandar';
  elsif new.tarifa is distinct from old.tarifa and coalesce(current_setting('apriscol.asignando_tarifa', true), '') <> 'on' then
    raise exception 'La tarifa de afiliado solo se asigna al verificar la afiliación a FEDEANCO.' using errcode = 'insufficient_privilege';
  end if;
  return new;
end;
$$;
create trigger fincas_tarifa_guard before insert or update of tarifa on public.fincas
  for each row execute function private.fincas_tarifa_guard();

create function public.marcar_tarifa_afiliado(p_finca uuid) returns boolean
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
  return true;
end;
$$;
revoke execute on function public.marcar_tarifa_afiliado(uuid) from public, anon;
grant execute on function public.marcar_tarifa_afiliado(uuid) to authenticated;

-- Para el equipo: las fincas con tarifa de afiliado (para cobrar US$ 20 y no US$ 72 al confirmar el pago).
create function public.admin_tarifas_fincas() returns table (finca_id uuid, tarifa text)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not private.es_admin_plataforma() then
    raise exception 'Solo el equipo de Apriscol puede ver esto.' using errcode = 'insufficient_privilege';
  end if;
  return query select f.id, f.tarifa from public.fincas f where f.tarifa <> 'estandar';
end;
$$;
revoke execute on function public.admin_tarifas_fincas() from public, anon;
grant execute on function public.admin_tarifas_fincas() to authenticated;
