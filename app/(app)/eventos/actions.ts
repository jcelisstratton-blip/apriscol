"use server";

import { revalidatePath } from "next/cache";
import { obtenerContexto } from "@/lib/contexto";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { crearClienteServidor } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** «Inscribirme» o «No me interesa». La base comprueba que la persona es afiliada y que el evento no ha pasado. */
export async function responderEvento(eventoId: string, inscribe: boolean): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!UUID.test(eventoId) || typeof inscribe !== "boolean") return { ok: false, error: "No encontramos ese evento." };
  await obtenerContexto();
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("responder_evento", { p_evento: eventoId, p_inscribe: inscribe });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  // La etiqueta «Nuevo» vive en el menú, que se dibuja en el layout.
  revalidatePath("/", "layout");
  return { ok: true };
}
