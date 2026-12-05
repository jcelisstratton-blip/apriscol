"use server";

import { revalidatePath } from "next/cache";
import { obtenerUsuario } from "@/lib/contexto";
import { crearClienteServidor } from "@/lib/supabase/server";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { normalizarCelular } from "@/lib/asistente/crm";

export type ResultadoCelular = { ok: true } | { ok: false; error: string };

/**
 * Guarda el celular de la persona en su perfil, ya normalizado («+573001234567»), para que el asistente la reconozca cuando escriba desde el chat o
 * WhatsApp (y para los recordatorios de pago del equipo). Vacío lo borra: nunca se conserva el anterior en silencio.
 */
export async function guardarCelular(texto: string): Promise<ResultadoCelular> {
  const user = await obtenerUsuario();
  const limpio = texto.trim();
  const celular = limpio ? normalizarCelular(limpio) : null;
  if (limpio && !celular) return { ok: false, error: "Escribe un celular válido, por ejemplo 300 123 4567. Si es de otro país, empieza con + y el indicativo." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("perfiles").update({ telefono: celular }).eq("id", user.id);
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  revalidatePath("/mas");
  return { ok: true };
}
