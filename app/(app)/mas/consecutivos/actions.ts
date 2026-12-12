"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { BUCKET_SOPORTES_CONSECUTIVOS, TIPOS_COMPROBANTE } from "@/lib/afiliacion";
import { obtenerContexto, obtenerUsuario } from "@/lib/contexto";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { leerNumero } from "@/lib/numeros";
import { puedeGestionar } from "@/lib/permisos";
import { crearClienteServidor } from "@/lib/supabase/server";

export type ResultadoConsecutivos = { ok: true } | { ok: false; error: string };

/** Pide consecutivos de un formulario a FEDEANCO. La base comprueba que la persona es afiliada y que no tenga ya una solicitud pendiente de ese formulario. */
export async function pedirConsecutivos(formulario: string, cantidad: string, soporte: string): Promise<ResultadoConsecutivos> {
  const { rol } = await obtenerContexto();
  if (!puedeGestionar(rol)) return { ok: false, error: "Solo el propietario o el administrador puede pedir consecutivos." };
  if (!formulario) return { ok: false, error: "Elige el formulario." };
  const n = leerNumero(cantidad);
  if (n === null || !Number.isInteger(n) || n < 1 || n > 200) return { ok: false, error: "Escribe una cantidad de 1 a 200." };
  if (!soporte) return { ok: false, error: "Adjunta el documento soporte." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("solicitar_consecutivos", { p_formulario: formulario, p_cantidad: n, p_soporte: soporte });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  revalidatePath("/mas/consecutivos");
  return { ok: true };
}

/** El servidor arma la ruta del soporte (`<user_id>/<uuid>.<ext>`) y emite un permiso de subida de un solo uso; la política de Storage lo vuelve a exigir. */
export async function prepararSoporteConsecutivos(tipoMime: string): Promise<{ path: string; token: string } | { error: string }> {
  const user = await obtenerUsuario();
  const ext = TIPOS_COMPROBANTE[tipoMime];
  if (!ext) return { error: "Usa una foto (JPG, PNG o WebP) o un PDF." };
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.storage.from(BUCKET_SOPORTES_CONSECUTIVOS).createSignedUploadUrl(`${user.id}/${randomUUID()}.${ext}`);
  if (error || !data) return { error: mensajeAmigable(error?.message ?? "No se pudo preparar la subida del soporte.") };
  return { path: data.path, token: data.token };
}

/** Anexa el soporte a una solicitud pendiente que se pidió sin él. */
export async function anexarSoporteConsecutivos(id: string, soporte: string): Promise<ResultadoConsecutivos> {
  await obtenerUsuario();
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("anexar_soporte_consecutivos", { p_id: id, p_soporte: soporte });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  revalidatePath("/mas/consecutivos");
  return { ok: true };
}
