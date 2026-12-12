-- El afiliado a FEDEANCO (finca con tarifa de afiliado) paga Hacienda a US$ 20: lo que renueve o pida es ese plan, tenga hoy el que tenga.
create or replace function public.solicitar_renovacion_plan(p_finca uuid, p_periodo text default 'mensual') returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_actual text;
  v_tarifa text;
begin
  if auth.uid() is null or private.rol_en(p_finca) is distinct from 'propietario' then
    raise exception 'Solo el propietario de la finca puede renovar el plan.' using errcode = 'insufficient_privilege';
  end if;
  if p_periodo not in ('mensual', 'anual') then
    raise exception 'El periodo de pago no es válido.';
  end if;
  select f.plan, f.tarifa into v_actual, v_tarifa from public.fincas f where f.id = p_finca;
  insert into public.solicitudes_plan as s (finca_id, user_id, plan_actual, plan_nuevo, periodo)
  values (p_finca, auth.uid(), v_actual, case when v_tarifa = 'afiliado_fedeanco' then 'hacienda' else v_actual end, p_periodo)
  on conflict (finca_id) where estado = 'pendiente'
  do update set periodo = excluded.periodo, user_id = excluded.user_id, created_at = now(),
                plan_nuevo = case when v_tarifa = 'afiliado_fedeanco' then excluded.plan_nuevo else s.plan_nuevo end;
end;
$$;

create or replace function public.solicitar_mejora_plan(p_finca uuid, p_plan text, p_periodo text default 'mensual') returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_actual text;
  v_tarifa text;
begin
  if auth.uid() is null or private.rol_en(p_finca) is distinct from 'propietario' then
    raise exception 'Solo el propietario de la finca puede mejorar el plan.' using errcode = 'insufficient_privilege';
  end if;
  if p_periodo not in ('mensual', 'anual') then
    raise exception 'El periodo de pago no es válido.';
  end if;
  if private.plan_rango(p_plan) = 0 then
    raise exception 'Ese plan no existe.';
  end if;
  select f.plan, f.tarifa into v_actual, v_tarifa from public.fincas f where f.id = p_finca;
  if v_tarifa = 'afiliado_fedeanco' and p_plan <> 'hacienda' then
    raise exception 'Como afiliado a FEDEANCO tu plan es el de afiliado; no se cambia a otro.';
  end if;
  if private.plan_rango(p_plan) <= private.plan_rango(v_actual) then
    raise exception 'Solo puedes mejorar hacia un plan superior al tuyo.';
  end if;
  insert into public.solicitudes_plan (finca_id, user_id, plan_actual, plan_nuevo, periodo)
  values (p_finca, auth.uid(), v_actual, p_plan, p_periodo)
  on conflict (finca_id) where estado = 'pendiente'
  do update set plan_nuevo = excluded.plan_nuevo, plan_actual = excluded.plan_actual, periodo = excluded.periodo,
                user_id = excluded.user_id, created_at = now();
end;
$$;
