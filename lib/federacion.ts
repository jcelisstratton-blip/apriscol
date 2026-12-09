import type { EstadoSolicitudFederacion } from "@/lib/tipos";

/**
 * Registro con la federación (FEDEANCO). Apriscol es independiente: la federación no ve nada de una finca. El criador SOLICITA el registro de un
 * animal; un empleado de la federación lo visita y lo revisa. Si cumple, le implanta el chip y emite su registro genealógico, y solo entonces la
 * federación ve su trazabilidad; si no cumple, queda con observaciones y no se comparte nada hasta que se resuelvan y se pida otra revisión.
 * La aprobación es definitiva: no se revoca. La solicitud vive en `solicitudes_registro_federacion` y cada visita en `visitas_registro_federacion`.
 * Lo económico de la finca (gastos, ventas, costos, nómina) nunca se comparte.
 */
export const FEDERACION = "FEDEANCO";
export const FINALIDAD_FEDERACION = "Control productivo y registro genealógico";

/**
 * Lo que lee la persona antes de solicitar. TEXTO PENDIENTE DE REVISIÓN LEGAL (Ley 1581 de 2012): cuando se apruebe uno definitivo se cambia aquí y
 * se sube `VERSION_TEXTO_FEDERACION`, que queda guardada con cada solicitud.
 */
export const TEXTO_AUTORIZACION = `Al solicitar el registro, aceptas que un empleado de ${FEDERACION} visite y revise este animal. Si cumple las condiciones, ${FEDERACION} le implanta un microchip y emite su registro genealógico, y desde ese momento Apriscol le comparte la identificación del animal, su genealogía, su producción, su reproducción y su sanidad, y quién eres (el nombre del propietario y de la finca), para ${FINALIDAD_FEDERACION.toLowerCase()}. ${FEDERACION} los trata como responsable, según su propia política. Si no cumple, no se comparte nada. La aprobación es definitiva: una vez emitido el registro no se puede retirar. No se comparten tus gastos, ventas, costos ni nómina, ni los datos de tu equipo.`;
export const VERSION_TEXTO_FEDERACION = "2026-12-09-solicitud-borrador";

export type TonoEstado = "neutro" | "ok" | "aviso" | "musgo";

const ESTADOS: Record<EstadoSolicitudFederacion, { etiqueta: string; tono: TonoEstado; explicacion: string }> = {
  solicitado: { etiqueta: "Solicitado", tono: "musgo", explicacion: `Esperando que ${FEDERACION} asigne a un empleado para visitar el animal. Todavía no se comparte nada.` },
  en_visita: { etiqueta: "En visita", tono: "musgo", explicacion: `Un empleado de ${FEDERACION} está revisando el animal. Todavía no se comparte nada.` },
  con_observaciones: { etiqueta: "Con observaciones", tono: "aviso", explicacion: "El animal no se ha aprobado: hay observaciones por resolver. Cuando las resuelvas, pide una nueva revisión. No se comparte nada mientras tanto." },
  aprobado: { etiqueta: "Aprobado", tono: "ok", explicacion: `Aprobado por ${FEDERACION}: ya tiene su chip y su registro genealógico, y se comparte su trazabilidad. La aprobación es definitiva.` },
};

export function infoEstado(estado: EstadoSolicitudFederacion) {
  return ESTADOS[estado];
}

/** ¿Este animal llega a la federación? Solo con la solicitud aprobada. */
export function animalCompartido(estado: EstadoSolicitudFederacion | null | undefined): boolean {
  return estado === "aprobado";
}

/**
 * ¿Este animal ya está en el libro genealógico de la federación? Los animales traídos de ese libro (`animales.libro_id`) ya le pertenecen: no se les
 * solicita registro. La solicitud es solo para animales nuevos (nacimientos y altas individuales).
 */
export function yaEnLibro(libroId: string | null | undefined): boolean {
  return Boolean(libroId);
}

/** Qué puede hacer el criador con un animal según su solicitud: pedirla si no existe, pedir otra revisión si hay observaciones, o nada. */
export function accionPosible(estado: EstadoSolicitudFederacion | null | undefined): "solicitar" | "nueva_revision" | null {
  if (!estado) return "solicitar";
  return estado === "con_observaciones" ? "nueva_revision" : null;
}
