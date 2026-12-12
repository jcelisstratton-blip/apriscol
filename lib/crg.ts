import type { ConsecutivosCrg } from "@/lib/tipos";

/**
 * «Solicitar CRG» (certificado de registro genealógico) en los nacimientos. Solo lo ve el afiliado a FEDEANCO; quien no lo es ve «Afiliarse a FEDEANCO».
 * Para registrar a la cría el afiliado debe tener consecutivos disponibles (`consecutivos.estado = 0`) del servicio con que quedó preñada la hembra
 * (monta directa A01, monta grupal o empadronamiento A01a, inseminación A02, transferencia de embriones A03), A04 (denuncia de nacimiento) y A05 (certificado de registro, CRG): los tres quedan guardados en la solicitud.
 * A08 (lavado de embriones) y A10 (colecta de semen) son de la donante y del macho: no se exigen. Esa regla vive en la base (`consecutivos_para_crg`);
 * aquí solo se lee su respuesta y se arma el aviso.
 */
// El nombre va escrito aquí (igual a `FEDERACION` de lib/federacion.ts) para que este archivo no importe a otros y se pueda probar solo.
const FEDERACION = "FEDEANCO";
export const RUTA_AFILIARME = "/onboarding/afiliarme";

/** Nombre corto de cada formulario, para decirle a la persona qué le falta. */
export const NOMBRE_FORMULARIO: Record<string, string> = {
  A01: "denuncia de servicio por monta directa",
  A01a: "certificación de servicio grupal por monta directa",
  A02: "denuncia de servicio por inseminación artificial",
  A03: "denuncia de servicio por transferencia de embriones",
  A04: "denuncia de nacimiento",
  A05: "certificado de registro genealógico (CRG)",
};

/** Una opción por formulario: el consecutivo más bajo disponible, ya elegido de entrada (la persona puede cambiarlo). Devuelve `{ codigo: id }`. */
export function consecutivosSugeridos(c: ConsecutivosCrg): Record<string, number> {
  const r: Record<string, number> = {};
  for (const f of c.requeridos) if (f.numeros[0]) r[f.codigo] = f.numeros[0].id;
  return r;
}

/** Los formularios que el afiliado no tiene disponibles (estado 0) para esta cría. */
export function formulariosFaltantes(c: ConsecutivosCrg): string[] {
  return c.requeridos.filter((r) => !(r.disponibles > 0)).map((r) => r.codigo);
}

/** Ningún nacido va sin chip: aviso cuando el afiliado no tiene uno libre; `null` si hay de dónde elegir. */
export function avisoSinChips(c: ConsecutivosCrg): string | null {
  return c.chips.length > 0 ? null : `No tienes chips disponibles. Para solicitar el CRG debes adquirir un chip con ${FEDERACION}: ningún nacido se registra sin chip.`;
}

/** Aviso cuando faltan formularios; `null` si están todos y se puede solicitar. */
export function avisoFaltantes(c: ConsecutivosCrg): string | null {
  const faltan = formulariosFaltantes(c);
  if (faltan.length === 0) return null;
  const lista = faltan.map((f) => (NOMBRE_FORMULARIO[f] ? `${f} (${NOMBRE_FORMULARIO[f]})` : f)).join(", ");
  const todos = faltan.length === c.requeridos.length;
  return todos
    ? `No tienes ningún formulario disponible. Para registrar al nuevo animal con ${FEDERACION} debes adquirir los consecutivos correspondientes: ${lista}.`
    : `Para registrar al nuevo animal con ${FEDERACION} te falta adquirir los consecutivos: ${lista}.`;
}
