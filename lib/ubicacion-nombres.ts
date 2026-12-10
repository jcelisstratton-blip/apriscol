import { sinTildes } from "@/lib/texto";

/**
 * Los nombres de departamento y municipio de la federación (DIVIPOLA, en mayúsculas: «BOGOTÁ, D.C.») se igualan con los de las listas de la app
 * («Bogotá, D.C.») sin mirar mayúsculas, tildes, comas, puntos ni espacios sobrantes. Si no hay coincidencia exacta, devuelve cadena vacía: mejor pedirlo que inventarlo.
 */
export function igualarNombre(opciones: readonly string[], nombre: string | null | undefined): string {
  const clave = (t: string) => sinTildes(t).replace(/[.,]/g, "").replace(/\s+/g, " ").trim();
  const buscado = clave(nombre ?? "");
  if (!buscado) return "";
  return opciones.find((o) => clave(o) === buscado) ?? "";
}
