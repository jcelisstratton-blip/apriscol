-- ¿El correo de la cuenta que llama está en `terceros`? Solo responde por el correo propio (el de la sesión): nunca recibe un correo ajeno,
-- así no sirve para averiguar quién está en el listado. Usa la misma comparación de correos que la afiliación.
create function public.mi_correo_esta_en_terceros() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.terceros t
     where private.correo_comparable(t.correo) <> ''
       and private.correo_comparable(t.correo) = private.correo_comparable(auth.jwt() ->> 'email')
  )
$$;
revoke execute on function public.mi_correo_esta_en_terceros() from public, anon;
grant execute on function public.mi_correo_esta_en_terceros() to authenticated;
