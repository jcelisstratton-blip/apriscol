-- «Solicitar CRG» en los nacimientos: ¿tiene el afiliado los consecutivos de FEDEANCO disponibles (estado 0) para registrar a la cría?
-- `consecutivos` solo la lee el superadmin, así que la comprobación va en una función que corre con permisos de la función, valida quién llama
-- (propietario o administrador de la finca del parto) y devuelve solo conteos de SU tercero (afiliación aprobada o vínculo verificado).
-- Reglas del dueño: siempre A01 y A04; si la hembra quedó por transferencia de embriones, además A03; si fue con semen colectado (inseminación), además A10.
create or replace function public.consecutivos_para_crg(p_parto uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_finca uuid; v_tipo text; v_tercero uuid; v_req text[]; v_filas jsonb;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  select p.finca_id, s.tipo into v_finca, v_tipo
    from public.partos p left join public.servicios s on s.id = p.servicio_id and s.finca_id = p.finca_id
   where p.id = p_parto;
  if v_finca is null or not private.puede_gestionar(v_finca) then
    raise exception 'No encontramos ese parto.' using errcode = 'insufficient_privilege';
  end if;

  select a.tercero_id into v_tercero from public.afiliaciones_federacion a where a.user_id = v_uid and a.estado = 'aprobada';
  if v_tercero is null then select v.tercero_id into v_tercero from public.vinculos_federacion v where v.user_id = v_uid; end if;
  if v_tercero is null then return jsonb_build_object('afiliado', false, 'requeridos', '[]'::jsonb); end if;

  v_req := case v_tipo when 'transferencia_embrionaria' then array['A01','A04','A03']
                       when 'inseminacion' then array['A01','A04','A10']
                       else array['A01','A04'] end;
  select jsonb_agg(jsonb_build_object('codigo', f.codigo,
           'disponibles', (select count(*) from public.consecutivos c where c.tercero_id = v_tercero and c.formulario_codigo = f.codigo and c.estado = 0))
           order by f.ord)
    into v_filas from unnest(v_req) with ordinality as f(codigo, ord);
  return jsonb_build_object('afiliado', true, 'requeridos', v_filas);
end;
$$;
revoke execute on function public.consecutivos_para_crg(uuid) from public, anon;
grant execute on function public.consecutivos_para_crg(uuid) to authenticated;
