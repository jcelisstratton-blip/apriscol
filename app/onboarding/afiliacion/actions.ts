"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { obtenerUsuario } from "@/lib/contexto";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { BUCKET_COMPROBANTES, TIPOS_COMPROBANTE, comprobanteValido } from "@/lib/afiliacion";

/** El servidor arma la ruta del comprobante (`<user_id>/<uuid>.<ext>`: aún no hay finca) y emite un permiso de subida de un solo uso; la política de Storage lo vuelve a exigir. */
export async function prepararSubidaComprobante(tipoMime: string): Promise<{ path: string; token: string } | { error: string }> {
  const user = await obtenerUsuario();
  const ext = TIPOS_COMPROBANTE[tipoMime];
  if (!ext) return { error: "Usa una foto (JPG, PNG o WebP) o un PDF." };
  const path = `${user.id}/${randomUUID()}.${ext}`;
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.storage.from(BUCKET_COMPROBANTES).createSignedUploadUrl(path);
  if (error || !data) return { error: mensajeAmigable(error?.message ?? "No se pudo preparar la subida del comprobante.") };
  return { path: data.path, token: data.token };
}

/** ¿Ya aprobaron el pago? Consulta el estado de la afiliación de quien llama (la base lo lee con su sesión). */
export async function consultarAprobacion(): Promise<{ aprobada: boolean }> {
  const user = await obtenerUsuario();
  const supabase = await crearClienteServidor();
  const [{ data }, { data: soportes }] = await Promise.all([
    supabase.from("afiliaciones_federacion").select("estado").maybeSingle(),
    // Quien no está en terceros no tiene afiliación: su pago vive en los soportes.
    supabase.from("solicitudes_afiliacion_soporte").select("estado").eq("user_id", user.id).eq("estado", "aprobado").limit(1),
  ]);
  return { aprobada: data?.estado === "aprobada" || Boolean(soportes?.length) };
}

export type EstadoEnvio = { ok: true } | { ok: false; error: string };

/** Registra el comprobante subido: la base comprueba que el correo esté verificado y que el archivo exista. */
export async function enviarComprobante(ruta: string): Promise<EstadoEnvio> {
  const user = await obtenerUsuario();
  if (!comprobanteValido(ruta, user.id)) return { ok: false, error: "El comprobante no es válido. Súbelo de nuevo." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("enviar_comprobante_afiliacion", { p_ruta: ruta });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  revalidatePath("/onboarding/afiliacion");
  return { ok: true };
}
