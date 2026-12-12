-- El enlace de un animal con el libro genealógico decide los padres de los nacidos: solo lo escriben las funciones de la base, nunca la app directamente.
create or replace function private.animales_libro_guardia() returns trigger language plpgsql set search_path to ''
as $function$
begin
  if current_user in ('authenticated', 'anon')
     and ((tg_op = 'INSERT' and new.libro_id is not null) or (tg_op = 'UPDATE' and new.libro_id is distinct from old.libro_id)) then
    raise exception 'El enlace con el libro genealógico no se cambia desde la aplicación.' using errcode = 'insufficient_privilege';
  end if;
  return new;
end $function$;
create or replace trigger animales_libro_guardia before insert or update of libro_id on public.animales
  for each row execute function private.animales_libro_guardia();
