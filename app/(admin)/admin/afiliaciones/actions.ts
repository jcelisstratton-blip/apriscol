"use server";

import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { esAdminPlataforma } from "@/lib/contexto";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { leerNumero } from "@/lib/numeros";
import { BUCKET_COMPROBANTES } from "@/lib/afiliacion";

export type ResultadoAfiliacion = { ok: true; detalle: string } | { ok: false; error: string };

/** Enlace temporal (5 minutos) para ver el comprobante. Solo el superadmin; la política de Storage lo exige también. */
export async function enlaceComprobante(afiliacionId: string): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (!(await esAdminPlataforma())) return { ok: false, error: "No tienes permiso para esto." };
  const supabase = await crearClienteServidor();
  const { data: filas, error } = await supabase.rpc("admin_listar_afiliaciones");
  const ruta = (filas ?? []).find((f) => f.id === afiliacionId)?.comprobante_path;
  if (error || !ruta) return { ok: false, error: "No encontramos el comprobante." };
  const { data, error: e } = await supabase.storage.from(BUCKET_COMPROBANTES).createSignedUrl(ruta, 300);
  if (e || !data) return { ok: false, error: "No se pudo abrir el comprobante." };
  return { ok: true, url: data.signedUrl };
}

/** Aprueba el pago: activa Hacienda con la tarifa de afiliado (queda en pagos y en la bitácora) y habilita traer los animales. */
export async function aprobarAfiliacion(afiliacionId: string, montoCop: string, referencia: string): Promise<ResultadoAfiliacion> {
  if (!(await esAdminPlataforma())) return { ok: false, error: "No tienes permiso para esto." };
  const monto = montoCop.trim() ? leerNumero(montoCop) : null;
  if (monto !== null && !(monto > 0)) return { ok: false, error: "El monto recibido no es válido." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("admin_aprobar_afiliacion", { p_id: afiliacionId, p_monto_cop: monto, p_referencia: referencia.trim().slice(0, 120) || null });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  for (const ruta of ["/admin/afiliaciones", "/admin/planes", "/admin/pagos", "/admin/auditoria", "/admin"]) revalidatePath(ruta);
  return { ok: true, detalle: "Afiliación aprobada: la finca quedó en Hacienda con la tarifa de afiliado." };
}

/** Rechaza el comprobante con un motivo que verá la persona; podrá enviar otro. */
export async function rechazarAfiliacion(afiliacionId: string, motivo: string): Promise<ResultadoAfiliacion> {
  if (!(await esAdminPlataforma())) return { ok: false, error: "No tienes permiso para esto." };
  if (motivo.trim().length < 5) return { ok: false, error: "Escribe el motivo (al menos 5 letras)." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("admin_rechazar_afiliacion", { p_id: afiliacionId, p_motivo: motivo.trim().slice(0, 300) });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  revalidatePath("/admin/afiliaciones");
  revalidatePath("/admin");
  return { ok: true, detalle: "Comprobante rechazado: la persona verá el motivo y podrá enviar otro." };
}

/** Enlace temporal (5 minutos) al soporte de pago de «Afiliarme a FEDEANCO» (el archivo vive en la carpeta de la persona). */
export async function enlaceSoporte(soporteId: string): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (!(await esAdminPlataforma())) return { ok: false, error: "No tienes permiso para esto." };
  const supabase = await crearClienteServidor();
  const { data: filas, error } = await supabase.rpc("admin_listar_soportes_afiliacion");
  const ruta = (filas ?? []).find((f) => f.id === soporteId)?.ruta;
  if (error || !ruta) return { ok: false, error: "No encontramos el soporte." };
  const { data, error: e } = await supabase.storage.from(BUCKET_COMPROBANTES).createSignedUrl(ruta, 300);
  if (e || !data) return { ok: false, error: "No se pudo abrir el soporte." };
  return { ok: true, url: data.signedUrl };
}

/** Aprueba el soporte (la persona sigue a llenar sus datos) o lo rechaza con un motivo que ella verá y podrá enviar otro. */
export async function resolverSoporte(soporteId: string, aprobar: boolean, motivo: string): Promise<ResultadoAfiliacion> {
  if (!(await esAdminPlataforma())) return { ok: false, error: "No tienes permiso para esto." };
  if (!aprobar && motivo.trim().length < 5) return { ok: false, error: "Escribe el motivo (al menos 5 letras)." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("admin_resolver_soporte_afiliacion", { p_id: soporteId, p_aprobar: aprobar, p_motivo: aprobar ? null : motivo.trim().slice(0, 300) });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  for (const ruta of ["/admin/afiliaciones", "/admin/auditoria"]) revalidatePath(ruta);
  return { ok: true, detalle: aprobar ? "Soporte aprobado: la persona ya puede seguir con sus datos." : "Soporte rechazado: la persona verá el motivo y podrá enviar otro." };
}
