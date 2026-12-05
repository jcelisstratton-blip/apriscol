-- El administrador de la plataforma prueba el chat sin tope, pero su conversación debe quedar en el CRM para poder revisarla.
-- Antes el servidor lo dejaba pasar sin guardar nada; ahora pasa por el CRM como cualquiera y la base le da un tope enorme.
-- Solo reemplaza `private.bot_cupo` (misma firma, sin `drop` ni `delete`): quien no es administrador conserva exactamente el cupo de siempre
-- (sin plan, 5 en total; con plan, 15 por día de Colombia).
create or replace function private.bot_cupo(p_contacto uuid)
returns table (con_plan boolean, tope integer, usadas integer, periodo text)
language sql stable security definer set search_path = ''
as $$
  with c as (
    select private.bot_cuenta_con_plan(bc.user_id) as con_plan,
           (bc.user_id is not null and exists (select 1 from public.plataforma_admins pa where pa.user_id = bc.user_id)) as admin
      from public.bot_contactos bc where bc.id = p_contacto)
  select c.con_plan,
         case when c.admin then 1000000 when c.con_plan then 15 else 5 end,
         (select count(*)::integer from public.bot_mensajes m
           where m.contacto_id = p_contacto
             and (m.resultado = 'respondida' or (m.resultado = 'pendiente' and m.created_at > now() - interval '10 minutes'))
             and (not c.con_plan or (m.created_at at time zone 'America/Bogota')::date = (now() at time zone 'America/Bogota')::date)),
         case when c.con_plan and not c.admin then 'dia' else 'total' end
    from c;
$$;
revoke execute on function private.bot_cupo(uuid) from public, anon, authenticated;
