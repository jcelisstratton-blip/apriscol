/**
 * Textos de la tabla `formularios` de FEDEANCO: el nombre viene en mayúsculas, sin tildes y con «FORMULARIO UNICO DE» delante; las condiciones vienen en HTML.
 * Aquí se vuelven legibles sin pintar nunca ese HTML tal cual.
 */
const TILDES: Record<string, string> = {
  certificacion: "certificación",
  inseminacion: "inseminación",
  afiliacion: "afiliación",
  genealogica: "genealógica",
};

export function nombreFormulario(descripcion: string | null | undefined): string {
  const t = (descripcion ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .replace(/^formulario [uú]nico de /, "")
    .replace(/[a-z]+/g, (p) => TILDES[p] ?? p);
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : "";
}

const ENTIDADES: Record<string, string> = {
  aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", ntilde: "ñ", uuml: "ü", agrave: "à",
  Aacute: "Á", Eacute: "É", Iacute: "Í", Oacute: "Ó", Uacute: "Ú", Ntilde: "Ñ",
  nbsp: " ", amp: "&", quot: '"', lt: "<", gt: ">", iquest: "¿", iexcl: "¡", deg: "°", ordm: "º",
};

/** El HTML de `formularios.observaciones` como lista de párrafos de texto plano. */
export function parrafos(html: string | null | undefined): string[] {
  return (html ?? "")
    .split(/<\/p>|<br\s*\/?>|<\/li>/i)
    .map((p) =>
      p
        .replace(/<[^>]*>/g, "")
        .replace(/&(#?\w+);/g, (todo, e: string) => (e.startsWith("#") ? String.fromCodePoint(Number(e.slice(1)) || 32) : (ENTIDADES[e] ?? todo)))
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter(Boolean);
}

/** Aclaración junto al soporte de los consecutivos: cada formulario pedido lleva su documento, aunque el pago haya sido uno solo. */
export const NOTA_SOPORTE_CONSECUTIVOS = "Si hiciste un solo pago, adjunta ese mismo documento en todos los formularios que pediste; si pagaste por separado, adjunta en cada formulario el comprobante de su pago.";
