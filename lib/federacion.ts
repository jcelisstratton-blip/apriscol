import type { AutorizacionFederacion } from "@/lib/tipos";

/**
 * Compartir con la federación (FEDEANCO). Apriscol es independiente: la federación no ve nada de una finca hasta que su propietario o administrador
 * lo autoriza (toda la finca o animales sueltos), y puede dejar de compartir cuando quiera. La autorización vive en `autorizaciones_federacion`
 * (nunca se edita ni se borra: se revoca). Lo económico de la finca (gastos, ventas, costos, nómina) nunca se comparte.
 */
export const FEDERACION = "FEDEANCO";
export const FINALIDAD_FEDERACION = "Control productivo y registro genealógico";

/**
 * Lo que lee la persona antes de autorizar. TEXTO PENDIENTE DE REVISIÓN LEGAL (Ley 1581 de 2012): cuando se apruebe uno definitivo se cambia aquí y
 * se sube `VERSION_TEXTO_FEDERACION`, que queda guardada con cada autorización.
 */
export const TEXTO_AUTORIZACION = `Al autorizar, Apriscol compartirá con ${FEDERACION} los datos de lo que elijas para ${FINALIDAD_FEDERACION.toLowerCase()}: la identificación de los animales, su genealogía, su producción, su reproducción y su sanidad. ${FEDERACION} los trata como responsable, según su propia política. No se comparten tus gastos, ventas, costos ni nómina. Puedes dejar de compartir cuando quieras.`;
export const VERSION_TEXTO_FEDERACION = "2026-12-09-borrador";

/** Lo que la persona puede entender de una autorización: vigente, y de qué alcance. */
export type EstadoCompartido = { finca: boolean; animales: ReadonlySet<string> };

/** Las autorizaciones vigentes de una finca (las no revocadas), resumidas: si comparte toda la finca y qué animales sueltos. */
export function estadoCompartido(filas: ReadonlyArray<Pick<AutorizacionFederacion, "animal_id" | "revocado_en" | "federacion">>): EstadoCompartido {
  const vigentes = filas.filter((f) => f.federacion === FEDERACION && !f.revocado_en);
  return {
    finca: vigentes.some((f) => f.animal_id === null),
    animales: new Set(vigentes.flatMap((f) => (f.animal_id ? [f.animal_id] : []))),
  };
}

/** ¿Este animal llega a la federación? Sí si se comparte toda la finca o él mismo. */
export function animalCompartido(estado: EstadoCompartido, animalId: string): boolean {
  return estado.finca || estado.animales.has(animalId);
}
