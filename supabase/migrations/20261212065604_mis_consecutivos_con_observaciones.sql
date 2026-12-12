-- «Consecutivos»: además del nombre, el texto de cada formulario (condiciones), para leerlo al elegirlo.
create or replace function public.mis_consecutivos() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare v_uid uuid := (select auth.uid()); v_tercero uuid;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.' using errcode = 'insufficient_privilege'; end if;
  v_tercero := private.tercero_afiliado_federacion();
  if v_tercero is null then return jsonb_build_object('afiliado', false, 'formularios', '[]'::jsonb, 'solicitudes', '[]'::jsonb); end if;
  return jsonb_build_object(
    'afiliado', true,
    'formularios', coalesce((select jsonb_agg(jsonb_build_object('codigo', f.codigo, 'descripcion', f.descripcion, 'observaciones', f.observaciones, 'valor', f.valor,
        'disponibles', (select count(*) from public.consecutivos x where x.tercero_id = v_tercero and x.formulario_codigo = f.codigo and x.estado = 0),
        'pendiente', (select s.cantidad from public.federacion_solicitudes_consecutivos s where s.solicitante_id = v_uid and s.formulario_codigo = f.codigo and s.aprobada_en is null limit 1)) order by f.id)
      from public.formularios f where f.codigo is not null), '[]'::jsonb),
    'solicitudes', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select s.id, s.formulario_codigo as formulario, s.cantidad, s.solicitada_en, s.aprobada_en, s.numeros, s.nota
          from public.federacion_solicitudes_consecutivos s where s.solicitante_id = v_uid order by s.solicitada_en desc limit 50) x), '[]'::jsonb));
end $$;
