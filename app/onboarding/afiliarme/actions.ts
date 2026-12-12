"use server";

import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { obtenerUsuario } from "@/lib/contexto";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { comprobanteValido } from "@/lib/afiliacion";
import type { EstadoEnvio } from "@/app/onboarding/afiliacion/actions";

/** Registra el soporte de pago subido por quien pide afiliarse a FEDEANCO sin estar en terceros (la base comprueba que el archivo exista en su carpeta). */
export async function enviarSoporteAfiliacion(ruta: string): Promise<EstadoEnvio> {
  const user = await obtenerUsuario();
  if (!comprobanteValido(ruta, user.id)) return { ok: false, error: "El soporte no es válido. Súbelo de nuevo." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("enviar_soporte_afiliacion", { p_ruta: ruta });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  revalidatePath("/onboarding/afiliarme");
  return { ok: true };
}
