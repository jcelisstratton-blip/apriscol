create or replace function private.afiliacion_al_registrarse()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_tercero uuid;
begin
  -- Ya no depende de una casilla: si el correo con el que se registra la persona es el de un afiliado en `terceros`, se deduce que es de FEDEANCO.
  -- La pantalla no cambia ni dice nada hasta que la persona verifica ese correo (`confirmar_correo_afiliado`), así que no se revela quién es afiliado.
  begin
    v_tercero := private.tercero_afiliado_libre(new.email);
    if v_tercero is not null then
      insert into public.afiliaciones_federacion (user_id, tercero_id) values (new.id, v_tercero);
    end if;
  exception when others then
    null;
  end;
  return new;
end;
$$;
