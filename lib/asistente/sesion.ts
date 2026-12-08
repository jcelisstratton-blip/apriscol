import "server-only";
import { crearClienteServidor } from "@/lib/supabase/server";

/** La persona de la sesión, VERIFICADA con Supabase (`getUser` consulta al servidor de autenticación; no se confía en la cookie sin comprobar). Nunca sale del navegador. */
export async function usuarioDeLaSesion(): Promise<string | null> {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

/** ¿Esta persona (de la sesión verificada) es administradora de la plataforma? Se pregunta con su propia sesión: la política de `plataforma_admins` solo deja ver su fila al superadmin. */
export async function esAdministrador(userId: string): Promise<boolean> {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.from("plataforma_admins").select("user_id").eq("user_id", userId).maybeSingle();
  return Boolean(data);
}
