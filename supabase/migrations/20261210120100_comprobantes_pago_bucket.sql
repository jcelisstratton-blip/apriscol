-- Comprobantes de pago de la afiliación a FEDEANCO: bucket privado propio (un bucket por tipo de uso), carpeta de la finca por su uuid.
-- Subir: quien gestiona la finca, solo si su afiliación está en «correo_verificado» o «pago_enviado» (nadie sube archivos sin haber verificado el correo).
-- Ver: quien gestiona la finca y el superadmin (por URL firmada de corta vida). No se actualiza ni se borra desde el navegador. `anon` no tiene acceso.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('comprobantes-pago', 'comprobantes-pago', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

create policy comprobantes_pago_ver on storage.objects for select to authenticated
  using (
    bucket_id = 'comprobantes-pago'
    and ((select private.es_admin_plataforma()) or (select private.puede_gestionar(private.carpeta_finca(name))))
  );

create policy comprobantes_pago_subir on storage.objects for insert to authenticated
  with check (
    bucket_id = 'comprobantes-pago'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$'
    and (select private.rol_en(private.carpeta_finca(name))) = 'propietario'
    and exists (
      select 1 from public.afiliaciones_federacion a
       where a.user_id = (select auth.uid()) and a.estado in ('correo_verificado', 'pago_enviado')
    )
  );
