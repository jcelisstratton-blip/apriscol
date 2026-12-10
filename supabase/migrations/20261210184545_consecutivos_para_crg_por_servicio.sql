-- «Solicitar CRG»: el formulario que se exige es el del servicio con que quedó preñada la hembra (más A04, la denuncia de nacimiento):
--   monta directa → A01 · monta grupal / empadronamiento → A01a · inseminación artificial → A02 · transferencia de embriones → A03.
-- A08 (lavado de embriones) y A10 (colecta de semen) son de la donante y del macho: no se exigen a la hembra.
-- Un servicio de monta natural es «de empadre» cuando la hembra está en un empadronamiento cerrado cuya fecha base es la del servicio.
create or replace function public.consecutivos_para_crg(p_parto uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_finca uuid; v_madre uuid; v_tipo text; v_fecha date; v_tercero uuid; v_req text[]; v_filas jsonb; v_empadre boolean := false;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  select p.finca_id, p.madre_id, s.tipo, s.fecha into v_finca, v_madre, v_tipo, v_fecha
    from public.partos p left join public.servicios s on s.id = p.servicio_id and s.finca_id = p.finca_id
   where p.id = p_parto;
  if v_finca is null or not private.puede_gestionar(v_finca) then
    raise exception 'No encontramos ese parto.' using errcode = 'insufficient_privilege';
  end if;

  select a.tercero_id into v_tercero from public.afiliaciones_federacion a where a.user_id = v_uid and a.estado = 'aprobada';
  if v_tercero is null then select v.tercero_id into v_tercero from public.vinculos_federacion v where v.user_id = v_uid; end if;
  if v_tercero is null then return jsonb_build_object('afiliado', false, 'requeridos', '[]'::jsonb); end if;

  if v_tipo = 'monta_natural' then
    select exists (select 1 from public.empadronamiento_hembras eh join public.empadronamientos e on e.id = eh.empadronamiento_id and e.finca_id = eh.finca_id
                    where eh.finca_id = v_finca and eh.hembra_id = v_madre and e.cerrado_en is not null and e.fecha_base = v_fecha) into v_empadre;
  end if;
  v_req := case v_tipo when 'transferencia_embrionaria' then array['A03','A04']
                       when 'inseminacion' then array['A02','A04']
                       else case when v_empadre then array['A01a','A04'] else array['A01','A04'] end end;
  select jsonb_agg(jsonb_build_object('codigo', f.codigo,
           'disponibles', (select count(*) from public.consecutivos c where c.tercero_id = v_tercero and c.formulario_codigo = f.codigo and c.estado = 0))
           order by f.ord)
    into v_filas from unnest(v_req) with ordinality as f(codigo, ord);
  return jsonb_build_object('afiliado', true, 'requeridos', v_filas);
end;
$$;
