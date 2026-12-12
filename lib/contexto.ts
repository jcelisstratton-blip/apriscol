import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { RUTA_SALIR } from "@/lib/supabase/sesion";
import { hoyBogota } from "@/lib/fechas";
import type { Finca, Perfil, RolFinca } from "@/lib/tipos";
import { estadoPlan, type EstadoPlan } from "@/lib/vigencia";

export type FincaConRol = Finca & { rol: RolFinca };

export type Contexto = {
  user: { id: string; email: string };
  perfil: Perfil | null;
  fincas: FincaConRol[];
  finca: FincaConRol;
  rol: RolFinca;
  /** Estado del plan de la finca activa (avisa, deja en solo lectura o bloquea). Lo decide la base: las cuentas de pruebas nunca se bloquean. */
  vigencia: EstadoPlan;
};

const ESTADOS: EstadoPlan[] = ["vigente", "por_vencer", "gracia", "bloqueada", "pendiente"];

/**
 * Usuario autenticado (o redirige a entrar de nuevo). Una verificación por petición.
 * Se leen las «claims» del JWT, que se validan con las llaves públicas del proyecto sin ir a Supabase en cada pantalla (`getUser()` hacía un viaje
 * de red por cada clic). Es lo mismo que ya hace el filtro de entrada (`proxy.ts`), y la base valida el mismo JWT en cada consulta (RLS).
 */
export const obtenerUsuario = cache(async () => {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  // Sin usuario (o con una sesión que ya no sirve) se pasa por /auth/salir, que borra las cookies: un simple /login podía volver a «/» en bucle.
  if (!claims?.sub) redirect(RUTA_SALIR);
  return { id: claims.sub, email: typeof claims.email === "string" ? claims.email : "" };
});

/** Fincas del usuario con su rol; sin fincas no hay panel, solo onboarding. */
export const obtenerContexto = cache(async (): Promise<Contexto> => {
  const user = await obtenerUsuario();
  const supabase = await crearClienteServidor();

  const [{ data: perfil }, { data: miembros }] = await Promise.all([
    supabase.from("perfiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("finca_miembros").select("finca_id, rol").eq("user_id", user.id),
  ]);

  const ids = (miembros ?? []).map((m) => m.finca_id);
  if (ids.length === 0) {
    if (await esAdminPlataforma()) redirect("/admin");
    // Quien pagó «Afiliarme a FEDEANCO» sin estar en terceros y ya tiene el soporte aprobado: primero llena sus datos, su criadero y su inventario inicial; con todo enviado, se le crea la finca y entra.
    const { data: nuevo } = await supabase.rpc("mis_datos_afiliado_nuevo");
    if (nuevo) redirect((nuevo as { inventario?: unknown }).inventario ? "/onboarding/afiliarme/entrar" : "/onboarding/afiliarme/datos");
    // Afiliado a FEDEANCO que aún no tiene finca (el pago va antes: al aprobarlo el equipo la crea): su pantalla es la de la afiliación, no la de crear finca.
    const { data: afiliacion } = await supabase.from("afiliaciones_federacion").select("estado").eq("user_id", user.id).maybeSingle();
    redirect(afiliacion ? "/onboarding/afiliacion" : "/onboarding");
  }

  const { data: fincasData } = await supabase.from("fincas").select("*").in("id", ids).order("nombre");
  const rolPorFinca = new Map((miembros ?? []).map((m) => [m.finca_id, m.rol]));
  const fincas: FincaConRol[] = (fincasData ?? []).map((f) => ({ ...f, rol: rolPorFinca.get(f.id)! }));
  if (fincas.length === 0) redirect("/onboarding");

  const finca = fincas.find((f) => f.id === perfil?.finca_activa_id) ?? fincas[0];
  // La base es la única fuente de verdad (incluye la exención de las cuentas de pruebas); si no responde, se calcula con la fecha de la finca.
  const { data: estado } = await supabase.rpc("estado_vigencia_finca", { p_finca: finca.id });
  const vigencia: EstadoPlan = ESTADOS.includes(estado as EstadoPlan) ? (estado as EstadoPlan) : estadoPlan(finca.plan_vence_en, hoyBogota());
  return { user, perfil: perfil ?? null, fincas, finca, rol: finca.rol, vigencia };
});

/** ¿La persona es administradora de la plataforma? (superadmin: vista global e importaciones del libro genealógico). */
export const esAdminPlataforma = cache(async (): Promise<boolean> => {
  const user = await obtenerUsuario();
  const supabase = await crearClienteServidor();
  const { data } = await supabase.from("plataforma_admins").select("user_id").eq("user_id", user.id).maybeSingle();
  return Boolean(data);
});
