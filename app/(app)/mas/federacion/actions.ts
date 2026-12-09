"use server";

import { revalidatePath } from "next/cache";
import { obtenerContexto } from "@/lib/contexto";
import { FEDERACION, FINALIDAD_FEDERACION, VERSION_TEXTO_FEDERACION, yaEnLibro } from "@/lib/federacion";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { puedeGestionar } from "@/lib/permisos";
import { crearClienteServidor } from "@/lib/supabase/server";

export type ResultadoFederacion = { ok: true } | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Solo el propietario o el administrador pide el registro; la base lo vuelve a exigir (RLS). */
async function contextoDeGestion(animalId: string): Promise<{ fincaId: string } | { error: string }> {
  if (!UUID.test(animalId)) return { error: "No encontramos ese animal." };
  const { finca, rol } = await obtenerContexto();
  if (!puedeGestionar(rol)) return { error: "Solo el propietario o el administrador de la finca puede pedir el registro." };
  return { fincaId: finca.id };
}

/** Pide el registro de un animal con la federación. Con la solicitud no se comparte nada: lo comparte la aprobación. Un doble toque no falla. */
export async function solicitarRegistro(animalId: string): Promise<ResultadoFederacion> {
  const ctx = await contextoDeGestion(animalId);
  if ("error" in ctx) return { ok: false, error: ctx.error };
  const supabase = await crearClienteServidor();
  const { data: animal } = await supabase.from("animales").select("estado, libro_id").eq("id", animalId).eq("finca_id", ctx.fincaId).maybeSingle();
  if (!animal) return { ok: false, error: "No encontramos ese animal." };
  if (yaEnLibro(animal.libro_id)) return { ok: false, error: `Este animal ya está en el libro genealógico de ${FEDERACION}: no necesita solicitud.` };
  if (animal.estado !== "activo") return { ok: false, error: "Solo se puede pedir el registro de un animal activo." };
  const { error } = await supabase.from("solicitudes_registro_federacion").insert({
    finca_id: ctx.fincaId,
    animal_id: animalId,
    federacion: FEDERACION,
    finalidad: FINALIDAD_FEDERACION,
    version_politica: VERSION_TEXTO_FEDERACION,
  });
  // 23505: ya hay una solicitud de ese animal (doble toque): el resultado es el mismo que la persona quería.
  if (error && error.code !== "23505") return { ok: false, error: mensajeAmigable(error.message) };
  revalidarFederacion(animalId);
  return { ok: true };
}

/** Pide otra revisión de un animal que quedó con observaciones. La base solo lo permite desde ese estado. */
export async function pedirNuevaRevision(animalId: string): Promise<ResultadoFederacion> {
  const ctx = await contextoDeGestion(animalId);
  if ("error" in ctx) return { ok: false, error: ctx.error };
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("solicitudes_registro_federacion")
    .update({ estado: "solicitado" })
    .eq("finca_id", ctx.fincaId)
    .eq("animal_id", animalId)
    .eq("federacion", FEDERACION)
    .eq("estado", "con_observaciones")
    .select("id");
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  if (!data || data.length === 0) return { ok: false, error: "Este animal no tiene observaciones por resolver." };
  revalidarFederacion(animalId);
  return { ok: true };
}

function revalidarFederacion(animalId: string) {
  revalidatePath("/mas/federacion");
  revalidatePath(`/hato/${animalId}`);
}
