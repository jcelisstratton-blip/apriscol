/**
 * Quien paga el formulario de afiliación sin estar en `terceros` y cuyo soporte aprueba el equipo llena, en orden: sus datos (`terceros`), su criadero y
 * prefijos (`prefijos`) y su inventario inicial (`inventario_inicial_afiliado`). Las claves del inventario son las columnas de esa tabla.
 */
export const PASOS_AFILIADO_NUEVO = ["persona", "criadero", "inventario"] as const;
export type PasoAfiliadoNuevo = (typeof PASOS_AFILIADO_NUEVO)[number];

export const GRUPOS_INVENTARIO = [
  {
    especie: "caprino",
    titulo: "Cabras",
    categorias: [
      { clave: "cabras_hembras_cabretonas", etiqueta: "Hembras cabretonas" },
      { clave: "cabras_adultas", etiqueta: "Cabras adultas" },
      { clave: "cabros_reproductores", etiqueta: "Machos reproductores" },
      { clave: "cabros_adultos", etiqueta: "Machos adultos" },
      { clave: "cabros_jovenes", etiqueta: "Machos jóvenes" },
    ],
  },
  {
    especie: "ovino",
    titulo: "Ovejas",
    categorias: [
      { clave: "ovejas_hembras_borregas", etiqueta: "Hembras borregas" },
      { clave: "ovejas_adultas", etiqueta: "Ovejas adultas" },
      { clave: "carneros", etiqueta: "Machos (carneros)" },
      { clave: "borregos", etiqueta: "Borregos" },
    ],
  },
] as const;

export const CLAVES_INVENTARIO: string[] = GRUPOS_INVENTARIO.flatMap((g) => g.categorias.map((c) => c.clave));

/** Qué paso sigue según lo que ya guardó (null = terminó). */
export function pasoSiguiente(d: { tercero: unknown; criadero: unknown; inventario: unknown } | null): PasoAfiliadoNuevo | null {
  if (!d?.tercero) return "persona";
  if (!d.criadero) return "criadero";
  if (!d.inventario) return "inventario";
  return null;
}
