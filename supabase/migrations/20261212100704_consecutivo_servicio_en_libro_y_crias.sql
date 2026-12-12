-- El consecutivo del servicio (A01 u otro de monta) queda también en el libro genealógico y en el nacido (crias), con el formulario que aplicó.
alter table public.libro_genealogico add column if not exists consecutivo_servicio text;
comment on column public.libro_genealogico.consecutivo_servicio is 'Consecutivo del formulario de servicio (A01, A01a, A02 o A03). El de nacimiento (A04) está en datos_origen.consec_nacimiento y el CRG es numero_registro.';

alter table public.crias
  add column if not exists consecutivo_servicio_numero text,
  add column if not exists formulario_servicio text check (formulario_servicio in ('A01','A01a','A02','A03')),
  add column if not exists formulario_servicio_nombre text;

create or replace function private.crias_consecutivo_guardia()
 returns trigger language plpgsql security definer set search_path to ''
as $function$
begin
  if coalesce(current_setting('apriscol.crg', true), '') = 'on' then return new; end if;
  if tg_op = 'INSERT' then
    new.consecutivo_servicio_numero := null; new.formulario_servicio := null; new.formulario_servicio_nombre := null;
  elsif new.consecutivo_servicio_numero is distinct from old.consecutivo_servicio_numero
     or new.formulario_servicio is distinct from old.formulario_servicio
     or new.formulario_servicio_nombre is distinct from old.formulario_servicio_nombre then
    raise exception 'El consecutivo del nacido lo pone la solicitud del CRG.';
  end if;
  return new;
end $function$;
create or replace trigger crias_consecutivo_guardia before insert or update on public.crias
  for each row execute function private.crias_consecutivo_guardia();

create or replace function public.solicitar_crg(p_parto uuid, p_animal uuid, p_consecutivos integer[], p_version text)
 returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare c record; s record; v_sol uuid; v_n int; v_serv record; v_nac record; v_crg record; v_nombre text;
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
  select btrim(regexp_replace(f.descripcion, '\s+', ' ', 'g')) into v_nombre from public.formularios f where f.codigo = v_serv.formulario_codigo;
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
  update public.crias set consecutivo_servicio_numero = v_serv.numero, formulario_servicio = v_serv.formulario_codigo, formulario_servicio_nombre = v_nombre
   where parto_id = p_parto and animal_id = p_animal and finca_id = c.o_finca;
  perform set_config('apriscol.crg', 'off', true);
  update public.consecutivos set estado = 1, fecha_uso = (now() at time zone 'America/Bogota')::date, solicitud_registro_id = v_sol
   where id = any(p_consecutivos);
  return jsonb_build_object('solicitud_id', v_sol, 'ya_existia', false);
end;
$function$;
