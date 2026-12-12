-- El libro distingue lo migrado de los nacimientos nuevos; el CRG exige un chip libre de la persona; y al aprobar la federación, el nacido entra al libro
-- con sus padres (enlazados por su registro, y con sus chips cuando los tienen) y sus consecutivos.
alter table public.libro_genealogico add column if not exists origen_registro text not null default 'migracion' check (origen_registro in ('migracion','nuevo'));
alter table public.libro_genealogico alter column origen_registro set default 'nuevo';
comment on column public.libro_genealogico.origen_registro is '«migracion»: historial traído del sistema anterior (MySQL). «nuevo»: nacidos registrados desde entonces.';

create or replace function private.libro_origen() returns trigger language plpgsql set search_path to ''
as $function$
begin
  -- El cargue del historial corre con la llave de servicio.
  if coalesce(auth.role(), '') = 'service_role' then new.origen_registro := 'migracion'; end if;
  return new;
end $function$;
create or replace trigger libro_genealogico_origen before insert on public.libro_genealogico for each row execute function private.libro_origen();

-- Chips que la persona puede poner a un nacido: suyos, sin usar (estado 0) y que no estén ya en el libro, en otra solicitud ni en un animal.
create or replace function private.chips_libres(p_tercero uuid)
 returns table (id integer, chip_maestro text) language sql stable security definer set search_path to ''
as $function$
  select h.id, h.chip_maestro::text from public.chips h join public.terceros t on t.entidad = h.entidad and t.nid_propietario = h.nid_propietario
   where t.id = p_tercero and h.estado = 0
     and not exists (select 1 from public.libro_genealogico l where l.chip = h.chip_maestro)
     and not exists (select 1 from public.solicitudes_registro_federacion s where s.chip = h.chip_maestro)
     and not exists (select 1 from public.animales an where an.chip = h.chip_maestro and an.deleted_at is null)
$function$;
revoke execute on function private.chips_libres(uuid) from public, anon, authenticated;

create or replace function private.solicitudes_registro_federacion_guardia()
 returns trigger language plpgsql security definer set search_path to ''
as $function$
declare v_crg constant boolean := coalesce(current_setting('apriscol.crg', true), '') = 'on';
begin
  if tg_op = 'INSERT' then
    new.estado := 'solicitado';
    new.solicitado_por := coalesce(auth.uid(), new.solicitado_por);
    new.solicitado_en := now();
    new.numero_registro := null; new.aprobado_en := null;
    if not v_crg then
      new.chip := null;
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
     and (old.chip is null or new.chip is not distinct from old.chip) and new.numero_registro is not distinct from old.numero_registro then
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
    if new.estado = 'aprobado' then
      new.aprobado_en := now();
      -- El número de registro es el del CRG (A05), como en todo el historial del libro.
      new.numero_registro := coalesce(nullif(btrim(new.numero_registro), ''), new.consecutivo_crg_numero);
    end if;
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

create or replace function public.consecutivos_para_crg(p_parto uuid)
 returns jsonb language plpgsql stable security definer set search_path to ''
as $function$
declare c record; v_filas jsonb; v_chips jsonb;
begin
  select * into c from private.crg_contexto(p_parto);
  if c.o_tercero is null then return jsonb_build_object('afiliado', false, 'requeridos', '[]'::jsonb, 'chips', '[]'::jsonb); end if;
  select jsonb_agg(jsonb_build_object('codigo', f.codigo,
           'disponibles', (select count(*) from public.consecutivos x where x.tercero_id = c.o_tercero and x.formulario_codigo = f.codigo and x.estado = 0),
           'numeros', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'numero', n.numero) order by n.numero)
                                  from (select x.id, x.numero from public.consecutivos x where x.tercero_id = c.o_tercero and x.formulario_codigo = f.codigo and x.estado = 0
                                         order by x.numero limit 100) n), '[]'::jsonb))
           order by f.ord)
    into v_filas from unnest(c.o_req) with ordinality as f(codigo, ord);
  select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'chip', h.chip_maestro) order by h.chip_maestro), '[]'::jsonb)
    into v_chips from (select * from private.chips_libres(c.o_tercero) order by chip_maestro limit 200) h;
  return jsonb_build_object('afiliado', true, 'requeridos', v_filas, 'chips', v_chips);
end;
$function$;

create or replace function public.solicitar_crg(p_parto uuid, p_animal uuid, p_consecutivos integer[], p_version text, p_chip integer)
 returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare c record; s record; v_sol uuid; v_n int; v_serv record; v_nac record; v_crg record; v_nombre text; v_chip text;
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
  -- Ningún nacido va sin chip: uno libre de la persona.
  perform 1 from public.chips where id = p_chip for update;
  select h.chip_maestro into v_chip from private.chips_libres(c.o_tercero) h where h.id = p_chip;
  if v_chip is null then raise exception 'Elige un chip disponible para el nacido.' using errcode = 'check_violation'; end if;
  select x.id, x.numero, x.formulario_codigo into v_serv from public.consecutivos x where x.id = any(p_consecutivos) and x.formulario_codigo = c.o_req[1];
  select x.id, x.numero into v_nac from public.consecutivos x where x.id = any(p_consecutivos) and x.formulario_codigo = 'A04';
  select x.id, x.numero into v_crg from public.consecutivos x where x.id = any(p_consecutivos) and x.formulario_codigo = 'A05';
  select btrim(regexp_replace(f.descripcion, '\s+', ' ', 'g')) into v_nombre from public.formularios f where f.codigo = v_serv.formulario_codigo;
  perform set_config('apriscol.crg', 'on', true);
  if s.id is null then
    insert into public.solicitudes_registro_federacion (finca_id, animal_id, federacion, finalidad, version_politica, parto_id, formulario_servicio,
        consecutivo_servicio_id, consecutivo_servicio_numero, consecutivo_nacimiento_id, consecutivo_nacimiento_numero, consecutivo_crg_id, consecutivo_crg_numero, chip)
      values (c.o_finca, p_animal, 'FEDEANCO', 'Control productivo y registro genealógico', p_version, p_parto, v_serv.formulario_codigo,
        v_serv.id, v_serv.numero, v_nac.id, v_nac.numero, v_crg.id, v_crg.numero, v_chip) returning id into v_sol;
  else
    v_sol := s.id;
    update public.solicitudes_registro_federacion set parto_id = p_parto, formulario_servicio = v_serv.formulario_codigo,
        consecutivo_servicio_id = v_serv.id, consecutivo_servicio_numero = v_serv.numero,
        consecutivo_nacimiento_id = v_nac.id, consecutivo_nacimiento_numero = v_nac.numero,
        consecutivo_crg_id = v_crg.id, consecutivo_crg_numero = v_crg.numero, chip = v_chip
     where id = v_sol;
  end if;
  update public.crias set consecutivo_servicio_numero = v_serv.numero, formulario_servicio = v_serv.formulario_codigo, formulario_servicio_nombre = v_nombre
   where parto_id = p_parto and animal_id = p_animal and finca_id = c.o_finca;
  perform set_config('apriscol.crg', 'off', true);
  update public.animales set chip = v_chip where id = p_animal and finca_id = c.o_finca;
  update public.chips set estado = 1 where id = p_chip;
  update public.consecutivos set estado = 1, fecha_uso = (now() at time zone 'America/Bogota')::date, solicitud_registro_id = v_sol
   where id = any(p_consecutivos);
  return jsonb_build_object('solicitud_id', v_sol, 'ya_existia', false);
end;
$function$;
revoke execute on function public.solicitar_crg(uuid, uuid, integer[], text, integer) from public, anon;
grant execute on function public.solicitar_crg(uuid, uuid, integer[], text, integer) to authenticated;

create or replace function private.solicitud_aprobada_al_libro() returns trigger language plpgsql security definer set search_path to ''
as $function$
declare a record; t record; v_madre uuid; v_madre_chip text; v_madre_raza smallint; v_padre uuid; v_padre_chip text; v_padre_raza smallint;
        v_prefijo text; v_criadero text; v_libro uuid; v_titular uuid;
begin
  select * into a from public.animales where id = new.animal_id and finca_id = new.finca_id;
  if a.id is null or a.libro_id is not null or new.consecutivo_crg_id is null then return new; end if;
  select te.* into t from public.consecutivos x join public.terceros te on te.id = x.tercero_id where x.id = new.consecutivo_crg_id;
  if t.id is null then return new; end if;
  select an.raza_id, coalesce(l.chip, nullif(btrim(an.chip), '')), l.id into v_madre_raza, v_madre_chip, v_madre
    from public.animales an left join public.libro_genealogico l on l.id = an.libro_id where an.id = a.madre_id and an.finca_id = a.finca_id;
  select an.raza_id, coalesce(l.chip, nullif(btrim(an.chip), '')), l.id into v_padre_raza, v_padre_chip, v_padre
    from public.animales an left join public.libro_genealogico l on l.id = an.libro_id where an.id = a.padre_id and an.finca_id = a.finca_id;
  select pr.prefijo, pr.criadero into v_prefijo, v_criadero from public.prefijos pr where pr.tercero_socio_id = t.id order by pr.prefijo limit 1;
  v_titular := private.upsert_titular(t.entidad, t.documento_tipo, t.nid_propietario);
  insert into public.libro_genealogico (entidad, numero_registro, chip, nombre, prefijo, especie, sexo, raza_id, concepcion, fecha_nacimiento, fecha_solicitud,
      color, rasgos, marcas, padre_id, madre_id, padre_chip_origen, madre_chip_origen, criadero, titular_id, criador_id, consecutivo_servicio, datos_origen, origen_registro)
  values (t.entidad, new.numero_registro, new.chip, coalesce(nullif(btrim(a.nombre), ''), a.numero_arete), v_prefijo, a.especie, a.sexo,
      coalesce(a.raza_id, case when v_madre_raza = v_padre_raza then v_madre_raza end),
      case new.formulario_servicio when 'A01' then 'MD' when 'A01a' then 'MDG' when 'A02' then 'IA' when 'A03' then 'TE' end,
      a.fecha_nacimiento, (new.solicitado_en at time zone 'America/Bogota')::date, a.color, a.rasgos, a.marcas,
      v_padre, v_madre, v_padre_chip, v_madre_chip, v_criadero, v_titular, v_titular, new.consecutivo_servicio_numero,
      jsonb_strip_nulls(jsonb_build_object('consec_nacimiento', new.consecutivo_nacimiento_numero)), 'nuevo')
  returning id into v_libro;
  update public.animales set libro_id = v_libro where id = a.id and finca_id = a.finca_id;
  update public.consecutivos set animal_id = v_libro where id = new.consecutivo_crg_id;
  return new;
end $function$;
create or replace trigger solicitudes_registro_federacion_al_libro after update of estado on public.solicitudes_registro_federacion
  for each row when (new.estado = 'aprobado' and old.estado is distinct from new.estado) execute function private.solicitud_aprobada_al_libro();
