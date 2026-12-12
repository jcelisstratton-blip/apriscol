/** Solo se aceptan rutas internas como destino de un login (evita redirecciones abiertas). */
export function destinoSeguro(next: FormDataEntryValue | string | null | undefined, porDefecto = "/"): string {
  const v = typeof next === "string" ? next : "";
  // El navegador borra tabuladores y saltos de línea de una dirección: «/<tab>/otro.sitio» se volvería «//otro.sitio». Con esos caracteres o con espacios no se acepta.
  return v.startsWith("/") && !v.startsWith("//") && !v.includes("\\") && !/[\u0000-\u0020\u007f\s]/.test(v) ? v : porDefecto;
}
