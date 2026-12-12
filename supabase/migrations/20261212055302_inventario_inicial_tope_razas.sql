-- Inventario inicial: se pueden marcar todas las razas del catálogo (hoy 28; el tope de 20 las rechazaba).
create or replace function public.guardar_inventario_inicial_afiliado(p_razas smallint[], p_cantidades jsonb) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_claves constant text[] := array['cabras_hembras_cabretonas','cabras_adultas','cabros_reproductores','cabros_adultos','cabros_jovenes','ovejas_hembras_borregas','ovejas_adultas','carneros','borregos'];
  v_k text; v_n integer; v_c integer[] := '{}';
  v_razas smallint[] := coalesce((select array_agg(distinct x) from unnest(coalesce(p_razas, '{}')) x), '{}');
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  if not private.soporte_afiliacion_aprobado() then
    raise exception 'Primero el equipo debe aprobar tu soporte de pago.' using errcode = 'insufficient_privilege';
  end if;
  if not exists (select 1 from public.terceros where cuenta_user_id = v_uid) then
    raise exception 'Primero llena tus datos personales.' using errcode = 'check_violation';
  end if;
  if cardinality(v_razas) > 100 or (select count(*) from public.razas where id = any (v_razas)) <> cardinality(v_razas) then
    raise exception 'Alguna raza no es válida.' using errcode = 'check_violation';
  end if;
  foreach v_k in array v_claves loop
    v_n := coalesce(nullif(p_cantidades ->> v_k, '')::integer, 0);
    if v_n < 0 or v_n > 100000 then raise exception 'Las cantidades van de 0 a 100.000.' using errcode = 'check_violation'; end if;
    v_c := v_c || v_n;
  end loop;
  insert into public.inventario_inicial_afiliado as i (user_id, razas, cabras_hembras_cabretonas, cabras_adultas, cabros_reproductores, cabros_adultos, cabros_jovenes,
                                                      ovejas_hembras_borregas, ovejas_adultas, carneros, borregos)
  values (v_uid, v_razas, v_c[1], v_c[2], v_c[3], v_c[4], v_c[5], v_c[6], v_c[7], v_c[8], v_c[9])
  on conflict (user_id) do update set razas = excluded.razas, cabras_hembras_cabretonas = excluded.cabras_hembras_cabretonas, cabras_adultas = excluded.cabras_adultas,
    cabros_reproductores = excluded.cabros_reproductores, cabros_adultos = excluded.cabros_adultos, cabros_jovenes = excluded.cabros_jovenes,
    ovejas_hembras_borregas = excluded.ovejas_hembras_borregas, ovejas_adultas = excluded.ovejas_adultas, carneros = excluded.carneros,
    borregos = excluded.borregos, updated_at = now();
end;
$$;
