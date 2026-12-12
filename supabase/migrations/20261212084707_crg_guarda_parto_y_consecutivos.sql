-- El CRG guarda en la solicitud de qué parto sale y los tres consecutivos usados: el del servicio (A01, A01a, A02 o A03), el de nacimiento (A04) y el del CRG (A05).
-- Solo agrega columnas. Los consecutivos los escribe únicamente `solicitar_crg`.
alter table public.solicitudes_registro_federacion
  add column if not exists parto_id uuid,
  add column if not exists formulario_servicio text check (formulario_servicio in ('A01','A01a','A02','A03')),
  add column if not exists consecutivo_servicio_id integer references public.consecutivos(id),
  add column if not exists consecutivo_servicio_numero text,
  add column if not exists consecutivo_nacimiento_id integer references public.consecutivos(id),
  add column if not exists consecutivo_nacimiento_numero text,
  add column if not exists consecutivo_crg_id integer references public.consecutivos(id),
  add column if not exists consecutivo_crg_numero text;
alter table public.solicitudes_registro_federacion
  add constraint solicitudes_registro_federacion_parto_fk foreign key (parto_id, finca_id) references public.partos (id, finca_id) on delete set null (parto_id);
create index if not exists solicitudes_registro_federacion_parto_idx on public.solicitudes_registro_federacion (parto_id);

create or replace function private.solicitudes_registro_federacion_guardia()
 returns trigger language plpgsql security definer set search_path to ''
as $function$
declare v_crg constant boolean := coalesce(current_setting('apriscol.crg', true), '') = 'on';
begin
  if tg_op = 'INSERT' then
    new.estado := 'solicitado';
    new.solicitado_por := coalesce(auth.uid(), new.solicitado_por);
    new.solicitado_en := now();
    new.chip := null; new.numero_registro := null; new.aprobado_en := null;
    if not v_crg then
      new.parto_id := null; new.formulario_servicio := null;
      new.consecutivo_servicio_id := null; new.consecutivo_servicio_numero := null;
      new.consecutivo_nacimiento_id := null; new.consecutivo_nacimiento_numero := null;
      new.consecutivo_crg_id := null; new.consecutivo_crg_numero := null;
    end if;
    return new;
  end if;
  -- Borrar un parto deja la solicitud sin él (llave foránea); no es una edición.
  if old.parto_id is not null and new.parto_id is null and to_jsonb(new) - 'parto_id' = to_jsonb(old) - 'parto_id' then return new; end if;
  if old.estado = 'aprobado' then
    raise exception 'La aprobación es definitiva: no se puede cambiar';
  end if;
  if new.finca_id is distinct from old.finca_id or new.animal_id is distinct from old.animal_id
     or new.federacion is distinct from old.federacion or new.finalidad is distinct from old.finalidad
     or new.version_politica is distinct from old.version_politica
     or new.solicitado_por is distinct from old.solicitado_por or new.solicitado_en is distinct from old.solicitado_en then
    raise exception 'Una solicitud no se edita';
  end if;
  -- `solicitar_crg` completa los consecutivos de una solicitud que se había pedido sin ellos (por ejemplo, desde la ficha).
  if v_crg and old.consecutivo_crg_id is null and new.estado = old.estado
     and new.chip is not distinct from old.chip and new.numero_registro is not distinct from old.numero_registro then
    new.updated_at := now();
    return new;
  end if;
  if new.parto_id is distinct from old.parto_id or new.formulario_servicio is distinct from old.formulario_servicio
     or new.consecutivo_servicio_id is distinct from old.consecutivo_servicio_id or new.consecutivo_servicio_numero is distinct from old.consecutivo_servicio_numero
     or new.consecutivo_nacimiento_id is distinct from old.consecutivo_nacimiento_id or new.consecutivo_nacimiento_numero is distinct from old.consecutivo_nacimiento_numero
     or new.consecutivo_crg_id is distinct from old.consecutivo_crg_id or new.consecutivo_crg_numero is distinct from old.consecutivo_crg_numero then
    raise exception 'Los consecutivos de una solicitud no se cambian';
  end if;
  if private.es_admin_plataforma() then
    if not ((old.estado = 'solicitado' and new.estado = 'en_visita')
         or (old.estado = 'en_visita' and new.estado in ('con_observaciones','aprobado'))) then
      raise exception 'Cambio de estado no permitido: % a %', old.estado, new.estado;
    end if;
    if new.estado = 'aprobado' then new.aprobado_en := now(); end if;
  else
    if not (old.estado = 'con_observaciones' and new.estado = 'solicitado') then
      raise exception 'Solo puedes pedir una nueva revisión cuando la federación dejó observaciones';
    end if;
    if new.chip is distinct from old.chip or new.numero_registro is distinct from old.numero_registro then
      raise exception 'El chip y el registro los asigna la federación';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $function$;

create or replace function private.crg_contexto(p_parto uuid, out o_finca uuid, out o_tercero uuid, out o_req text[])
 returns record language plpgsql stable security definer set search_path to ''
as $function$
declare v_uid uuid := (select auth.uid()); v_madre uuid; v_tipo text; v_fecha date; v_empadre boolean := false;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  select p.finca_id, p.madre_id, s.tipo, s.fecha into o_finca, v_madre, v_tipo, v_fecha
    from public.partos p left join public.servicios s on s.id = p.servicio_id and s.finca_id = p.finca_id where p.id = p_parto;
  if o_finca is null or not private.puede_gestionar(o_finca) then
    raise exception 'No encontramos ese parto.' using errcode = 'insufficient_privilege';
  end if;
  o_tercero := private.tercero_afiliado_federacion();
  if o_tercero is null then return; end if;
  if v_tipo = 'monta_natural' then
    select exists (select 1 from public.empadronamiento_hembras eh join public.empadronamientos e on e.id = eh.empadronamiento_id and e.finca_id = eh.finca_id
                    where eh.finca_id = o_finca and eh.hembra_id = v_madre and e.cerrado_en is not null and e.fecha_base = v_fecha) into v_empadre;
  end if;
  -- Primero el del servicio, luego el de nacimiento (A04) y el del CRG (A05).
  o_req := case v_tipo when 'transferencia_embrionaria' then array['A03','A04','A05']
                       when 'inseminacion' then array['A02','A04','A05']
                       else case when v_empadre then array['A01a','A04','A05'] else array['A01','A04','A05'] end end;
end;
$function$;

create or replace function public.solicitar_crg(p_parto uuid, p_animal uuid, p_consecutivos integer[], p_version text)
 returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare c record; s record; v_sol uuid; v_n int; v_serv record; v_nac record; v_crg record;
begin
  select * into c from private.crg_contexto(p_parto);
  if c.o_tercero is null then raise exception 'Para solicitar el CRG primero debes afiliarte a FEDEANCO.' using errcode = 'insufficient_privilege'; end if;
  if not exists (select 1 from public.crias cr join public.animales a on a.id = cr.animal_id and a.finca_id = cr.finca_id
                  where cr.parto_id = p_parto and cr.animal_id = p_animal and cr.finca_id = c.o_finca and cr.vivo and a.estado = 'activo' and a.libro_id is null) then
    raise exception 'Esa cría no es de este parto, no está activa o ya está en el libro genealógico.' using errcode = 'check_violation';
  end if;
  if coalesce(p_version, '') = '' then raise exception 'Falta la versión del texto que aceptas.' using errcode = 'check_violation'; end if;
  perform 1 from public.consecutivos where id = any(coalesce(p_consecutivos, '{}')) for update;
  select x.id, x.consecutivo_crg_id, x.estado into s from public.solicitudes_registro_federacion x where x.animal_id = p_animal and x.federacion = 'FEDEANCO';
  if s.id is not null and (s.consecutivo_crg_id is not null or s.estado = 'aprobado') then
    return jsonb_build_object('solicitud_id', s.id, 'ya_existia', true);
  end if;
  select count(*) into v_n from public.consecutivos x
   where x.id = any(coalesce(p_consecutivos, '{}')) and x.tercero_id = c.o_tercero and x.estado = 0 and x.formulario_codigo = any (c.o_req);
  if v_n <> array_length(c.o_req, 1) or (select count(distinct x.formulario_codigo) from public.consecutivos x where x.id = any(p_consecutivos)) <> array_length(c.o_req, 1)
     or cardinality(p_consecutivos) <> array_length(c.o_req, 1) then
    raise exception 'Elige un consecutivo disponible de cada formulario (%).', array_to_string(c.o_req, ', ') using errcode = 'check_violation';
  end if;
  select x.id, x.numero, x.formulario_codigo into v_serv from public.consecutivos x where x.id = any(p_consecutivos) and x.formulario_codigo = c.o_req[1];
  select x.id, x.numero into v_nac from public.consecutivos x where x.id = any(p_consecutivos) and x.formulario_codigo = 'A04';
  select x.id, x.numero into v_crg from public.consecutivos x where x.id = any(p_consecutivos) and x.formulario_codigo = 'A05';
  perform set_config('apriscol.crg', 'on', true);
  if s.id is null then
    insert into public.solicitudes_registro_federacion (finca_id, animal_id, federacion, finalidad, version_politica, parto_id, formulario_servicio,
        consecutivo_servicio_id, consecutivo_servicio_numero, consecutivo_nacimiento_id, consecutivo_nacimiento_numero, consecutivo_crg_id, consecutivo_crg_numero)
      values (c.o_finca, p_animal, 'FEDEANCO', 'Control productivo y registro genealógico', p_version, p_parto, v_serv.formulario_codigo,
        v_serv.id, v_serv.numero, v_nac.id, v_nac.numero, v_crg.id, v_crg.numero) returning id into v_sol;
  else
    v_sol := s.id;
    update public.solicitudes_registro_federacion set parto_id = p_parto, formulario_servicio = v_serv.formulario_codigo,
        consecutivo_servicio_id = v_serv.id, consecutivo_servicio_numero = v_serv.numero,
        consecutivo_nacimiento_id = v_nac.id, consecutivo_nacimiento_numero = v_nac.numero,
        consecutivo_crg_id = v_crg.id, consecutivo_crg_numero = v_crg.numero
     where id = v_sol;
  end if;
  perform set_config('apriscol.crg', 'off', true);
  update public.consecutivos set estado = 1, fecha_uso = (now() at time zone 'America/Bogota')::date, solicitud_registro_id = v_sol
   where id = any(p_consecutivos);
  return jsonb_build_object('solicitud_id', v_sol, 'ya_existia', false);
end;
$function$;
