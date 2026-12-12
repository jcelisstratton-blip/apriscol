-- «Solicitar CRG» consume los consecutivos: la persona elige UNO de cada formulario que le toca (de los que tiene en estado 0) y, al pedir el CRG de una cría,
-- esos consecutivos pasan a estado 1 (usado, con fecha de uso) y la solicitud de registro se crea en la MISMA transacción (todo o nada, sin gastar dos veces).
-- `consecutivos_para_crg` ahora también devuelve los números disponibles de cada formulario para elegirlos. Retrocompatible: solo se agregan campos y una columna.
alter table public.consecutivos add column if not exists solicitud_registro_id uuid references public.solicitudes_registro_federacion(id) on delete set null;
create index if not exists consecutivos_solicitud_registro_idx on public.consecutivos (solicitud_registro_id) where solicitud_registro_id is not null;

-- Quién pide, de qué finca es el parto, a qué tercero de la federación pertenece y qué formularios exige (reglas en reproduccion.md).
create or replace function private.crg_contexto(p_parto uuid, out o_finca uuid, out o_tercero uuid, out o_req text[])
language plpgsql stable security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid()); v_madre uuid; v_tipo text; v_fecha date; v_empadre boolean := false;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  select p.finca_id, p.madre_id, s.tipo, s.fecha into o_finca, v_madre, v_tipo, v_fecha
    from public.partos p left join public.servicios s on s.id = p.servicio_id and s.finca_id = p.finca_id where p.id = p_parto;
  if o_finca is null or not private.puede_gestionar(o_finca) then
    raise exception 'No encontramos ese parto.' using errcode = 'insufficient_privilege';
  end if;
  select a.tercero_id into o_tercero from public.afiliaciones_federacion a where a.user_id = v_uid and a.estado = 'aprobada';
  if o_tercero is null then select v.tercero_id into o_tercero from public.vinculos_federacion v where v.user_id = v_uid; end if;
  if o_tercero is null then return; end if;
  if v_tipo = 'monta_natural' then
    select exists (select 1 from public.empadronamiento_hembras eh join public.empadronamientos e on e.id = eh.empadronamiento_id and e.finca_id = eh.finca_id
                    where eh.finca_id = o_finca and eh.hembra_id = v_madre and e.cerrado_en is not null and e.fecha_base = v_fecha) into v_empadre;
  end if;
  o_req := case v_tipo when 'transferencia_embrionaria' then array['A03','A04']
                       when 'inseminacion' then array['A02','A04']
                       else case when v_empadre then array['A01a','A04'] else array['A01','A04'] end end;
end;
$$;
revoke execute on function private.crg_contexto(uuid) from public, anon, authenticated;

create or replace function public.consecutivos_para_crg(p_parto uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare c record; v_filas jsonb;
begin
  select * into c from private.crg_contexto(p_parto);
  if c.o_tercero is null then return jsonb_build_object('afiliado', false, 'requeridos', '[]'::jsonb); end if;
  select jsonb_agg(jsonb_build_object('codigo', f.codigo,
           'disponibles', (select count(*) from public.consecutivos x where x.tercero_id = c.o_tercero and x.formulario_codigo = f.codigo and x.estado = 0),
           'numeros', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'numero', n.numero) order by n.numero)
                                  from (select x.id, x.numero from public.consecutivos x where x.tercero_id = c.o_tercero and x.formulario_codigo = f.codigo and x.estado = 0
                                         order by x.numero limit 100) n), '[]'::jsonb))
           order by f.ord)
    into v_filas from unnest(c.o_req) with ordinality as f(codigo, ord);
  return jsonb_build_object('afiliado', true, 'requeridos', v_filas);
end;
$$;

-- Pide el CRG de UNA cría: marca como usado un consecutivo de cada formulario exigido y crea la solicitud de registro. Un doble toque no gasta nada.
create or replace function public.solicitar_crg(p_parto uuid, p_animal uuid, p_consecutivos integer[], p_version text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare c record; v_sol uuid; v_n int;
begin
  select * into c from private.crg_contexto(p_parto);
  if c.o_tercero is null then raise exception 'Para solicitar el CRG primero debes afiliarte a FEDEANCO.' using errcode = 'insufficient_privilege'; end if;
  if not exists (select 1 from public.crias cr join public.animales a on a.id = cr.animal_id and a.finca_id = cr.finca_id
                  where cr.parto_id = p_parto and cr.animal_id = p_animal and cr.finca_id = c.o_finca and cr.vivo and a.estado = 'activo' and a.libro_id is null) then
    raise exception 'Esa cría no es de este parto, no está activa o ya está en el libro genealógico.' using errcode = 'check_violation';
  end if;
  if coalesce(p_version, '') = '' then raise exception 'Falta la versión del texto que aceptas.' using errcode = 'check_violation'; end if;
  -- Se bloquean los consecutivos elegidos para que dos toques seguidos no gasten dos veces.
  perform 1 from public.consecutivos where id = any(coalesce(p_consecutivos, '{}')) for update;
  select s.id into v_sol from public.solicitudes_registro_federacion s where s.animal_id = p_animal and s.federacion = 'FEDEANCO';
  if v_sol is not null then return jsonb_build_object('solicitud_id', v_sol, 'ya_existia', true); end if;
  select count(*) into v_n from public.consecutivos x
   where x.id = any(coalesce(p_consecutivos, '{}')) and x.tercero_id = c.o_tercero and x.estado = 0 and x.formulario_codigo = any (c.o_req);
  if v_n <> array_length(c.o_req, 1) or (select count(distinct x.formulario_codigo) from public.consecutivos x where x.id = any(p_consecutivos)) <> array_length(c.o_req, 1)
     or cardinality(p_consecutivos) <> array_length(c.o_req, 1) then
    raise exception 'Elige un consecutivo disponible de cada formulario (%).', array_to_string(c.o_req, ', ') using errcode = 'check_violation';
  end if;
  insert into public.solicitudes_registro_federacion (finca_id, animal_id, federacion, finalidad, version_politica)
    values (c.o_finca, p_animal, 'FEDEANCO', 'Control productivo y registro genealógico', p_version) returning id into v_sol;
  update public.consecutivos set estado = 1, fecha_uso = (now() at time zone 'America/Bogota')::date, solicitud_registro_id = v_sol
   where id = any(p_consecutivos);
  return jsonb_build_object('solicitud_id', v_sol, 'ya_existia', false);
end;
$$;
revoke execute on function public.solicitar_crg(uuid, uuid, integer[], text) from public, anon;
grant execute on function public.solicitar_crg(uuid, uuid, integer[], text) to authenticated;
