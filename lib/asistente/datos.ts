/**
 * Lo que el asistente lee **en el momento** de cada pregunta, para no depender de la copia fija de la base de conocimiento: los formularios de FEDEANCO
 * (`formularios`), el valor del formulario de afiliación (`tarifas_afiliacion`) y la lista de videos (`lib/tutoriales.ts`). Aquí solo se ordena y se limpia;
 * la lectura de la base está en `servidor.ts`. Todo es información de la federación o pública: nada de una persona ni de una finca.
 */
import { LISTA_YOUTUBE, TUTORIALES, disponible } from "@/lib/tutoriales";

/** Nombre de la fila del formulario de afiliación en `tarifas_afiliacion`. */
export const CATEGORIA_FORMULARIO_AFILIACION = "FORMULARIO DE AFILIACION";

/** Lo más largo que viaja de un texto de observaciones (es HTML editable por la federación). */
export const MAX_OBSERVACION = 4000;

export type FilaFormulario = { codigo: string | null; descripcion: string | null; observaciones: string | null; valor: number | null; anio: number | null };

export type DatosVivos = {
  formularios: { codigo: string; nombre: string; valor: number | null; anio: number | null }[];
  /** Cada texto de observaciones una sola vez, con los formularios que lo tienen (hoy es el mismo en todos). */
  observaciones: { formularios: string[]; texto: string }[];
  /** Valor en pesos del formulario de afiliación. */
  afiliacion: number | null;
  /** Lo que el Reglamento de FEDEANCO dice de la pregunta (lo edita la federación en su panel; aquí no hay nada escrito). Falta si la base no lo tiene o falla. */
  reglamento?: ReglamentoIA;
};

/** Lo que devuelve la función `reglamento_para_bot` de la base: las reglas más cercanas a la pregunta, el índice de temas y el contacto de FEDEANCO. */
export type ReglamentoIA = {
  fichas: {
    titulo: string; resumen: string; cita: string; plazo: string | null; quien: string | null;
    /** `vigente`, `por_definir`, `con_error` o `sin_aclarar`. */
    estado: string; nota: string | null; siguientes: string[]; del_mismo_tema: string[];
  }[];
  /** Hay reglas de sanciones que solo ven los afiliados y esta persona no lo es. */
  hay_mas_para_afiliados: boolean;
  indice: string[];
  contacto: { nombre: string | null; correo: string | null; celular: string | null } | null;
};

/** Limpia lo que llegó de la base antes de mandarlo al flujo: solo texto y listas cortas. `undefined` si no sirve. */
export function limpiarReglamento(crudo: unknown): ReglamentoIA | undefined {
  if (!crudo || typeof crudo !== "object") return undefined;
  const r = crudo as Record<string, unknown>;
  const t = (v: unknown, max = 700) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
  const tn = (v: unknown, max = 700) => t(v, max) || null;
  const lista = (v: unknown, n: number, max = 200) => (Array.isArray(v) ? v.map((x) => t(x, max)).filter(Boolean).slice(0, n) : []);
  const fichas = (Array.isArray(r.fichas) ? r.fichas : []).slice(0, 8).flatMap((x) => {
    const f = x && typeof x === "object" ? (x as Record<string, unknown>) : null;
    if (!f || !t(f.titulo) || !t(f.resumen, 1500)) return [];
    return [{ titulo: t(f.titulo, 160), resumen: t(f.resumen, 1500), cita: t(f.cita, 200), plazo: tn(f.plazo, 200), quien: tn(f.quien, 200), estado: t(f.estado, 20), nota: tn(f.nota, 1500), siguientes: lista(f.siguientes, 5), del_mismo_tema: lista(f.del_mismo_tema, 3, 160) }];
  });
  const c = r.contacto && typeof r.contacto === "object" ? (r.contacto as Record<string, unknown>) : null;
  return { fichas, hay_mas_para_afiliados: r.hay_mas_para_afiliados === true, indice: lista(r.indice, 30, 80), contacto: c ? { nombre: tn(c.nombre, 120), correo: tn(c.correo, 120), celular: tn(c.celular, 60) } : null };
}

export type VideoIA = { numero: number; titulo: string; resumen: string };

const ENTIDADES: Record<string, string> = {
  nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', ndash: "–", mdash: "—", ordm: "º", ordf: "ª", iquest: "¿", iexcl: "¡",
  aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", agrave: "à", egrave: "è", ntilde: "ñ", uuml: "ü",
  Aacute: "Á", Eacute: "É", Iacute: "Í", Oacute: "Ó", Uacute: "Ú", Ntilde: "Ñ",
};

/** El texto de un HTML sencillo: sin etiquetas, con un salto de línea por párrafo. */
export function textoPlano(html: string): string {
  return html
    .replace(/<\/(p|li|div|h\d|tr)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#\d+|[a-z]+);/gi, (todo, e: string) => (e[0] === "#" ? String.fromCharCode(Number(e.slice(1))) : (ENTIDADES[e] ?? todo)))
    .replace(/[ \t\r]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

/** De cada código queda el del año más reciente; los textos de observaciones repetidos se juntan. */
export function armarDatosVivos(filas: FilaFormulario[], afiliacion: number | null): DatosVivos {
  const porCodigo = new Map<string, FilaFormulario>();
  for (const f of filas) {
    const codigo = f.codigo?.trim();
    if (!codigo) continue;
    const previo = porCodigo.get(codigo);
    if (!previo || (f.anio ?? 0) > (previo.anio ?? 0)) porCodigo.set(codigo, f);
  }
  const ordenados = [...porCodigo].sort(([a], [b]) => a.localeCompare(b));
  const textos = new Map<string, string[]>();
  for (const [codigo, f] of ordenados) {
    const texto = textoPlano(f.observaciones ?? "").slice(0, MAX_OBSERVACION);
    if (texto) textos.set(texto, [...(textos.get(texto) ?? []), codigo]);
  }
  return {
    formularios: ordenados.map(([codigo, f]) => ({ codigo, nombre: (f.descripcion ?? "").replace(/\s+/g, " ").trim(), valor: f.valor, anio: f.anio })),
    observaciones: [...textos].map(([texto, formularios]) => ({ formularios, texto })),
    afiliacion,
  };
}

/** Los videos que la IA puede recomendar: solo los que ya están en YouTube. Sin direcciones: la IA devuelve el número y la web pone el enlace. */
export const videosParaIA = (): VideoIA[] => TUTORIALES.filter(disponible).map(({ numero, titulo, resumen }) => ({ numero, titulo, resumen }));

/**
 * El video de ese número, o `null` si no existe o no está publicado. Abre en YouTube dentro de la lista del canal (al lado quedan los demás tutoriales). La
 * dirección sale siempre de nuestra lista, nunca de lo que escriba la IA.
 */
export function videoPorNumero(numero: number): { titulo: string; url: string } | null {
  const t = TUTORIALES.find((x) => x.numero === numero);
  return t && disponible(t) ? { titulo: t.titulo, url: `https://www.youtube.com/watch?v=${t.youtube}&list=${LISTA_YOUTUBE}` } : null;
}
