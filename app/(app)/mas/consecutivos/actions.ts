"use server";

import { revalidatePath } from "next/cache";
import { obtenerContexto } from "@/lib/contexto";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { leerNumero } from "@/lib/numeros";
import { puedeGestionar } from "@/lib/permisos";
import { crearClienteServidor } from "@/lib/supabase/server";

export type ResultadoConsecutivos = { ok: true } | { ok: false; error: string };

/** Pide consecutivos de un formulario a FEDEANCO. La base comprueba que la persona es afiliada y que no tenga ya una solicitud pendiente de ese formulario. */
export async function pedirConsecutivos(formulario: string, cantidad: string): Promise<ResultadoConsecutivos> {
  const { rol } = await obtenerContexto();
  if (!puedeGestionar(rol)) return { ok: false, error: "Solo el propietario o el administrador puede pedir consecutivos." };
  if (!formulario) return { ok: false, error: "Elige el formulario." };
  const n = leerNumero(cantidad);
  if (n === null || !Number.isInteger(n) || n < 1 || n > 200) return { ok: false, error: "Escribe una cantidad de 1 a 200." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("solicitar_consecutivos", { p_formulario: formulario, p_cantidad: n });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  revalidatePath("/mas/consecutivos");
  return { ok: true };
}
