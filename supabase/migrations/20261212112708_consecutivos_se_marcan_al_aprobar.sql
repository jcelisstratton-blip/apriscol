-- Igual que el chip: los consecutivos del CRG se marcan usados (estado 1 y fecha de uso) al APROBAR la solicitud. Al pedirlo solo quedan ligados a ella
-- (`solicitud_registro_id`), y así ya no se ofrecen ni se cuentan como disponibles.
create or replace function public.consecutivos_para_crg(p_parto uuid)
 returns jsonb language plpgsql stable security definer set search_path to ''
as $function$
declare c record; v_filas jsonb; v_chips jsonb;
begin
  select * into c from private.crg_contexto(p_parto);
  if c.o_tercero is null then return jsonb_build_object('afiliado', false, 'requeridos', '[]'::jsonb, 'chips', '[]'::jsonb); end if;
  select jsonb_agg(jsonb_build_object('codigo', f.codigo,
           'disponibles', (select count(*) from public.consecutivos x where x.tercero_id = c.o_tercero and x.formulario_codigo = f.codigo and x.estado = 0 and x.solicitud_registro_id is null),
           'numeros', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'numero', n.numero) order by n.numero)
                                  from (select x.id, x.numero from public.consecutivos x where x.tercero_id = c.o_tercero and x.formulario_codigo = f.codigo and x.estado = 0 and x.solicitud_registro_id is null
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
   where x.id = any(coalesce(p_consecutivos, '{}')) and x.tercero_id = c.o_tercero and x.estado = 0 and x.solicitud_registro_id is null and x.formulario_codigo = any (c.o_req);
  if v_n <> array_length(c.o_req, 1) or (select count(distinct x.formulario_codigo) from public.consecutivos x where x.id = any(p_consecutivos)) <> array_length(c.o_req, 1)
     or cardinality(p_consecutivos) <> array_length(c.o_req, 1) then
    raise exception 'Elige un consecutivo disponible de cada formulario (%).', array_to_string(c.o_req, ', ') using errcode = 'check_violation';
  end if;
  -- Ningún nacido va sin chip: uno libre de la persona. El candado evita que dos solicitudes a la vez tomen el mismo.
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
  -- Quedan reservados para esta solicitud; se marcan usados al aprobarla.
  update public.consecutivos set solicitud_registro_id = v_sol where id = any(p_consecutivos);
  return jsonb_build_object('solicitud_id', v_sol, 'ya_existia', false);
end;
$function$;

create or replace function private.solicitud_aprobada_al_libro() returns trigger language plpgsql security definer set search_path to ''
as $function$
declare a record; t record; v_madre uuid; v_madre_chip text; v_madre_raza smallint; v_padre uuid; v_padre_chip text; v_padre_raza smallint;
        v_prefijo text; v_criadero text; v_libro uuid; v_titular uuid;
begin
  if new.consecutivo_crg_id is null then return new; end if;
  select te.* into t from public.consecutivos x join public.terceros te on te.id = x.tercero_id where x.id = new.consecutivo_crg_id;
  if t.id is null then return new; end if;
  -- Los consecutivos y el chip quedan usados; el chip, a nombre del solicitante.
  update public.consecutivos set estado = 1, fecha_uso = (now() at time zone 'America/Bogota')::date where solicitud_registro_id = new.id;
  update public.chips set nid_propietario = t.nid_propietario, estado = 1, homologado = 'N' where entidad = t.entidad and chip_maestro = new.chip;
  select * into a from public.animales where id = new.animal_id and finca_id = new.finca_id;
  if a.id is null or a.libro_id is not null then return new; end if;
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

create or replace function public.mis_consecutivos()
 returns jsonb language plpgsql stable security definer set search_path to ''
as $function$
declare v_uid uuid := (select auth.uid()); v_tercero uuid;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  v_tercero := private.tercero_afiliado_federacion();
  if v_tercero is null then return jsonb_build_object('afiliado', false, 'formularios', '[]'::jsonb, 'solicitudes', '[]'::jsonb); end if;
  return jsonb_build_object(
    'afiliado', true,
    'formularios', coalesce((select jsonb_agg(jsonb_build_object('codigo', f.codigo, 'descripcion', f.descripcion, 'observaciones', f.observaciones, 'valor', f.valor,
        'disponibles', (select count(*) from public.consecutivos x where x.tercero_id = v_tercero and x.formulario_codigo = f.codigo and x.estado = 0 and x.solicitud_registro_id is null),
        'pendiente', (select s.cantidad from public.federacion_solicitudes_consecutivos s where s.solicitante_id = v_uid and s.formulario_codigo = f.codigo and s.aprobada_en is null limit 1)) order by f.id)
      from public.formularios f where f.codigo is not null), '[]'::jsonb),
    'solicitudes', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select s.id, s.formulario_codigo as formulario, s.cantidad, s.valor_unitario, s.solicitada_en, s.aprobada_en, s.numeros, s.nota, s.soporte_ruta is not null as con_soporte
          from public.federacion_solicitudes_consecutivos s where s.solicitante_id = v_uid order by s.solicitada_en desc limit 50) x), '[]'::jsonb));
end $function$;
