-- Afiliación a FEDEANCO, orden corregido: el pago va ANTES de la finca.
--  · El comprobante se sube a la carpeta de la PERSONA (`<user_id>/<uuid>.<ext>`): al verificar el correo todavía no hay finca.
--  · Al aprobar el pago, el equipo deja a la persona con su finca (la que ya tenga como propietaria o una nueva con el nombre de su criadero en el
--    libro genealógico), en Hacienda con tarifa de afiliado. Después, con documento + microchip, se traen sus animales y se le ofrecen los datos de
--    su finca (de `prefijos`, el del libro genealógico primero) y los suyos (de `terceros`) para revisarlos y corregirlos.
--  · Los datos de la federación (`prefijos`, `terceros`) solo se muestran a quien ya probó documento + microchip (`datos_verificados_en`).
--  · «Mis datos»: nombre, celular, dirección, ubicación y profesión de la persona, en `perfiles`.
-- Retrocompatible: columnas nuevas nulas, función nueva con otra firma (la de la versión anterior sigue existiendo) y políticas nuevas que se suman.

alter table public.perfiles
  add column direccion text, add column departamento text, add column municipio text, add column profesion text,
  add constraint perfiles_datos_personales_ck check (
    char_length(direccion) <= 200 and char_length(departamento) <= 60 and char_length(municipio) <= 80 and char_length(profesion) <= 80);

alter table public.afiliaciones_federacion add column datos_verificados_en timestamptz;
-- Antes el comprobante exigía finca; ahora la finca llega con la aprobación.
alter table public.afiliaciones_federacion drop constraint afiliaciones_federacion_pago_ck;
alter table public.afiliaciones_federacion add constraint afiliaciones_federacion_pago_ck
  check ((estado in ('pago_enviado', 'aprobada')) = (comprobante_path is not null and pago_enviado_en is not null));
alter table public.afiliaciones_federacion add constraint afiliaciones_federacion_finca_aprobada_ck
  check (estado <> 'aprobada' or finca_id is not null);
alter table public.afiliaciones_federacion add constraint afiliaciones_federacion_datos_ck
  check (datos_verificados_en is null or estado = 'aprobada');
grant select (datos_verificados_en) on public.afiliaciones_federacion to authenticated;

-- Comprobante en la carpeta de la persona.
create policy comprobantes_pago_ver_propio on storage.objects for select to authenticated
  using (bucket_id = 'comprobantes-pago' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy comprobantes_pago_subir_propio on storage.objects for insert to authenticated
  with check (
    bucket_id = 'comprobantes-pago'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (select 1 from public.afiliaciones_federacion a where a.user_id = (select auth.uid()) and a.estado in ('correo_verificado', 'pago_enviado'))
  );
