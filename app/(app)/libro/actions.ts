"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { crearClienteServidor } from "@/lib/supabase/server";
import { obtenerContexto, obtenerUsuario } from "@/lib/contexto";
import { puedeGestionar } from "@/lib/permisos";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import type { RespuestaTraer } from "@/lib/tipos";
import { aplicarDatosFederacion } from "@/lib/datos-federacion";

export type EstadoFormTraer = { error?: string; resultado?: RespuestaTraer } | undefined;

const esquema = z.object({
  documento: z
    .string()
    .trim()
    .regex(/^[0-9.\-\s]{5,20}$/, "Escribe solo el número del documento, sin letras."),
  chip: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9*.\-\s]{4,30}$/, "Escribe el microchip tal como aparece en el animal o en su registro."),
});

export async function traerAnimales(_: EstadoFormTraer, form: FormData): Promise<EstadoFormTraer> {
  const { finca, rol, perfil } = await obtenerContexto();
  if (!puedeGestionar(rol)) return { error: "Solo el propietario o un administrador de la finca puede traer animales." };
  if (perfil?.libro_resuelto_en) return { error: "Esta opción es de una sola vez, al crear la cuenta, y ya la usaste." };
  const datos = esquema.safeParse(Object.fromEntries(form));
  if (!datos.success) return { error: datos.error.issues[0]?.message };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("traer_animales_libro", { p_finca: finca.id, p_documento: datos.data.documento, p_chip: datos.data.chip });
  if (error) return { error: mensajeAmigable(error.message) };
  // Documento + microchip probados: lo que FEDEANCO tiene de la persona y de su criadero queda guardado en «Mis datos» y «Datos de la finca».
  if ((data as RespuestaTraer).encontrado) {
    const user = await obtenerUsuario();
    await aplicarDatosFederacion(supabase, user.id, finca, perfil);
  }
  revalidatePath("/hato");
  revalidatePath("/", "layout");
  return { resultado: data as RespuestaTraer };
}

/** Cierra el paso único de «traer mis animales» (al terminar o al omitirlo): de aquí en adelante los animales nuevos se registran a mano. */
export async function finalizarTraerAnimales() {
  const user = await obtenerUsuario();
  const supabase = await crearClienteServidor();
  await supabase.from("perfiles").update({ libro_resuelto_en: new Date().toISOString() }).eq("id", user.id);
  revalidatePath("/", "layout");
  // Afiliado que probó documento + microchip: sigue la revisión de los datos de su finca y los suyos, que FEDEANCO ya tenía.
  const { data: afiliacion } = await supabase.from("afiliaciones_federacion").select("datos_verificados_en").eq("user_id", user.id).maybeSingle();
  redirect(afiliacion?.datos_verificados_en ? "/onboarding/datos" : "/");
}

export type EstadoVincular = { error?: string; ok?: boolean; fallo?: boolean } | undefined;

/**
 * Cuenta que ya existía antes del registro de afiliados: prueba su documento + microchip (mismas protecciones que al traer animales) para que
 * «Mis datos» y «Datos de la finca» muestren lo que FEDEANCO tiene de ella. No importa animales.
 */
export async function vincularFederacion(_: EstadoVincular, form: FormData): Promise<EstadoVincular> {
  const { finca, rol, perfil } = await obtenerContexto();
  if (!puedeGestionar(rol)) return { error: "Solo el propietario o un administrador de la finca puede hacerlo." };
  const datos = esquema.safeParse(Object.fromEntries(form));
  if (!datos.success) return { error: datos.error.issues[0]?.message };
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("vincular_datos_federacion", { p_finca: finca.id, p_documento: datos.data.documento, p_chip: datos.data.chip });
  if (error) return { error: mensajeAmigable(error.message) };
  if (!(data as { encontrado: boolean }).encontrado) return { fallo: true };
  const user = await obtenerUsuario();
  await aplicarDatosFederacion(supabase, user.id, finca, perfil, { alVincular: true });
  revalidatePath("/", "layout");
  return { ok: true };
}
