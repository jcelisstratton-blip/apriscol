"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { obtenerContexto } from "@/lib/contexto";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { BUCKET_COMPROBANTES, TIPOS_COMPROBANTE, comprobanteValido } from "@/lib/afiliacion";

/** El servidor arma la ruta del comprobante (`<finca>/<uuid>.<ext>`) y emite un permiso de subida de un solo uso; la política de Storage lo vuelve a exigir. */
export async function prepararSubidaComprobante(tipoMime: string): Promise<{ path: string; token: string } | { error: string }> {
  const { finca, rol } = await obtenerContexto();
  if (rol !== "propietario") return { error: "Solo el propietario de la finca puede enviar el comprobante." };
  const ext = TIPOS_COMPROBANTE[tipoMime];
  if (!ext) return { error: "Usa una foto (JPG, PNG o WebP) o un PDF." };
  const path = `${finca.id}/${randomUUID()}.${ext}`;
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.storage.from(BUCKET_COMPROBANTES).createSignedUploadUrl(path);
  if (error || !data) return { error: mensajeAmigable(error?.message ?? "No se pudo preparar la subida del comprobante.") };
  return { path: data.path, token: data.token };
}

export type EstadoEnvio = { ok: true } | { ok: false; error: string };

/** Registra el comprobante subido: la base comprueba que sea el propietario, que el correo esté verificado y que el archivo exista. */
export async function enviarComprobante(ruta: string): Promise<EstadoEnvio> {
  const { finca, rol } = await obtenerContexto();
  if (rol !== "propietario") return { ok: false, error: "Solo el propietario de la finca puede enviar el comprobante." };
  if (!comprobanteValido(ruta, finca.id)) return { ok: false, error: "El comprobante no es válido. Súbelo de nuevo." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("enviar_comprobante_afiliacion", { p_finca: finca.id, p_ruta: ruta });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  revalidatePath("/onboarding/afiliacion");
  return { ok: true };
}
