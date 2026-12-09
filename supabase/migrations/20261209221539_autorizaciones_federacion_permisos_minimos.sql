-- Solo lo necesario para authenticated (TRUNCATE no respeta RLS).
revoke truncate, references, trigger on public.autorizaciones_federacion from authenticated;
revoke all on public.autorizaciones_federacion from anon;
