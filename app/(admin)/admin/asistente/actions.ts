"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { crearClienteServidor } from "@/lib/supabase/server";
import { esAdminPlataforma } from "@/lib/contexto";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { esEstadoContacto, type FilaContactoBot, type MensajeBot } from "@/lib/asistente/crm";

export type ResultadoAsistente = { ok: true } | { ok: false; error: string };

const SIN_PERMISO = "No tienes permiso para esto.";
const uuid = z.uuid();

/** Un tramo de la lista de contactos del asistente, con la búsqueda (celular, nombre o correo) y el filtro de estado hechos en la base. */
export async function cargarContactos(buscar: string, estado: string | null, desde: number, cantidad: number): Promise<{ filas: FilaContactoBot[]; total: number }> {
  if (!(await esAdminPlataforma())) throw new Error(SIN_PERMISO);
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("admin_bot_contactos", {
    p_buscar: buscar.slice(0, 80),
    p_estado: esEstadoContacto(estado) ? estado : null,
    p_desde: desde,
    p_cantidad: cantidad,
  });
  if (error) throw new Error(mensajeAmigable(error.message));
  const filas = data ?? [];
  return { filas, total: Number(filas[0]?.total ?? 0) };
}

/** Un tramo de las preguntas y respuestas de un contacto, de la más reciente a la más antigua. */
export async function cargarMensajes(contactoId: string, desde: number, cantidad: number): Promise<{ filas: MensajeBot[]; total: number }> {
  if (!(await esAdminPlataforma())) throw new Error(SIN_PERMISO);
  if (!uuid.safeParse(contactoId).success) throw new Error("Contacto no válido.");
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("admin_bot_mensajes", { p_contacto: contactoId, p_desde: desde, p_cantidad: cantidad });
  if (error) throw new Error(mensajeAmigable(error.message));
  const filas = data ?? [];
  return { filas, total: Number(filas[0]?.total ?? 0) };
}

function refrescar(id: string) {
  revalidatePath("/admin/asistente");
  revalidatePath(`/admin/asistente/${id}`);
}

/** Cambia el estado de seguimiento del contacto. */
export async function cambiarEstado(id: string, estado: string): Promise<ResultadoAsistente> {
  if (!(await esAdminPlataforma())) return { ok: false, error: SIN_PERMISO };
  if (!uuid.safeParse(id).success || !esEstadoContacto(estado)) return { ok: false, error: "Elige un estado válido." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("admin_bot_cambiar_estado", { p_id: id, p_estado: estado });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  refrescar(id);
  return { ok: true };
}

/** Agrega una nota del superadmin al contacto. */
export async function agregarNota(id: string, texto: string): Promise<ResultadoAsistente> {
  if (!(await esAdminPlataforma())) return { ok: false, error: SIN_PERMISO };
  const limpio = texto.trim();
  if (!uuid.safeParse(id).success) return { ok: false, error: "Contacto no válido." };
  if (!limpio) return { ok: false, error: "Escribe la nota." };
  if (limpio.length > 2000) return { ok: false, error: "La nota es muy larga (máximo 2.000 letras)." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("admin_bot_agregar_nota", { p_id: id, p_texto: limpio });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  refrescar(id);
  return { ok: true };
}

/** Vincula el contacto a una cuenta por su correo (el bot ya no lo cambia) o, con el correo vacío, lo desvincula. */
export async function vincularCuenta(id: string, correo: string): Promise<ResultadoAsistente> {
  if (!(await esAdminPlataforma())) return { ok: false, error: SIN_PERMISO };
  if (!uuid.safeParse(id).success) return { ok: false, error: "Contacto no válido." };
  const limpio = correo.trim().toLowerCase();
  if (limpio && !z.email().safeParse(limpio).success) return { ok: false, error: "Escribe un correo válido." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("admin_bot_vincular", { p_id: id, p_correo: limpio || null });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  refrescar(id);
  return { ok: true };
}
