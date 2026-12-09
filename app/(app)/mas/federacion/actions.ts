"use server";

import { revalidatePath } from "next/cache";
import { obtenerContexto } from "@/lib/contexto";
import { FEDERACION, FINALIDAD_FEDERACION, VERSION_TEXTO_FEDERACION } from "@/lib/federacion";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { puedeGestionar } from "@/lib/permisos";
import { crearClienteServidor } from "@/lib/supabase/server";

export type ResultadoFederacion = { ok: true } | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Solo el propietario o el administrador decide qué se comparte; la base lo vuelve a exigir (RLS). `animalId` vacío = toda la finca. */
async function contextoDeGestion(animalId?: string): Promise<{ fincaId: string } | { error: string }> {
  if (animalId !== undefined && !UUID.test(animalId)) return { error: "No encontramos ese animal." };
  const { finca, rol } = await obtenerContexto();
  if (!puedeGestionar(rol)) return { error: "Solo el propietario o el administrador de la finca decide qué se comparte." };
  return { fincaId: finca.id };
}

/** Autoriza compartir con la federación (toda la finca o un animal). Si ya estaba autorizado, no hace nada y sigue siendo correcto. */
export async function autorizarFederacion(animalId?: string): Promise<ResultadoFederacion> {
  const ctx = await contextoDeGestion(animalId);
  if ("error" in ctx) return { ok: false, error: ctx.error };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("autorizaciones_federacion").insert({
    finca_id: ctx.fincaId,
    animal_id: animalId ?? null,
    federacion: FEDERACION,
    finalidad: FINALIDAD_FEDERACION,
    version_politica: VERSION_TEXTO_FEDERACION,
  });
  // 23505: ya hay una autorización vigente para eso (doble toque): el resultado es el mismo que la persona quería.
  if (error && error.code !== "23505") return { ok: false, error: mensajeAmigable(error.message) };
  revalidarFederacion(animalId);
  return { ok: true };
}

/** Deja de compartir (toda la finca o un animal). La autorización no se borra: queda revocada, con su fecha. */
export async function revocarFederacion(animalId?: string): Promise<ResultadoFederacion> {
  const ctx = await contextoDeGestion(animalId);
  if ("error" in ctx) return { ok: false, error: ctx.error };
  const supabase = await crearClienteServidor();
  let consulta = supabase
    .from("autorizaciones_federacion")
    .update({ revocado_en: new Date().toISOString() })
    .eq("finca_id", ctx.fincaId)
    .eq("federacion", FEDERACION)
    .is("revocado_en", null);
  consulta = animalId ? consulta.eq("animal_id", animalId) : consulta.is("animal_id", null);
  const { error } = await consulta;
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  revalidarFederacion(animalId);
  return { ok: true };
}

function revalidarFederacion(animalId?: string) {
  revalidatePath("/mas/federacion");
  if (animalId) revalidatePath(`/hato/${animalId}`);
}
