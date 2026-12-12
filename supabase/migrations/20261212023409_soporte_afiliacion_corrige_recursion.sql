-- La política de subida contaba en `storage.objects` desde su propia política (recursión infinita: «infinite recursion detected in policy for relation objects»).
-- El conteo pasa a una función que corre sin RLS y solo cuenta la carpeta de quien llama.
create function private.archivos_soporte_propios() returns integer
language sql stable security definer set search_path = ''
as $$
  select count(*)::integer from storage.objects o
   where o.bucket_id = 'comprobantes-pago' and (storage.foldername(o.name))[1] = (select auth.uid())::text
$$;
revoke execute on function private.archivos_soporte_propios() from public, anon;
grant execute on function private.archivos_soporte_propios() to authenticated;

drop policy comprobantes_pago_subir_solicitud on storage.objects;
create policy comprobantes_pago_subir_solicitud on storage.objects for insert to authenticated
  with check (
    bucket_id = 'comprobantes-pago'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select private.archivos_soporte_propios()) < 5
  );
