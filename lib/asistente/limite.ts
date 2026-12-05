/**
 * Frenos contra el abuso del chat, en memoria por instancia del servidor (el mismo criterio que el límite del MCP, `lib/mcp/limite.ts`): no son una barrera exacta
 * entre instancias, pero frenan a quien escribe sin parar o prueba celulares al azar para ganar preguntas gratis. El cupo de verdad vive en la base (`bot_cupo`).
 */
const HORA_MS = 3_600_000;

/** Cuántos mensajes por hora puede mandar una misma dirección IP (alto: varias personas comparten la IP de una red móvil). */
export const MAX_MENSAJES_IP_HORA = 80;
/** Cuántos celulares distintos puede probar una misma IP en una hora (el cupo es por celular: sin esto se podrían inventar números para ganar preguntas). */
export const MAX_CELULARES_IP_HORA = 5;

/** `permitir(ip)` cuenta una llamada; falso si ya llegó al tope de la ventana. */
export function crearLimiteMensajes(max = MAX_MENSAJES_IP_HORA, ventanaMs = HORA_MS) {
  const marcas = new Map<string, number[]>();
  return {
    permitir(ip: string, ahora = Date.now()): boolean {
      const recientes = (marcas.get(ip) ?? []).filter((t) => ahora - t < ventanaMs);
      if (recientes.length >= max) {
        marcas.set(ip, recientes);
        return false;
      }
      recientes.push(ahora);
      marcas.set(ip, recientes);
      if (marcas.size > 5000) for (const [k, v] of marcas) if (v.every((t) => ahora - t >= ventanaMs)) marcas.delete(k);
      return true;
    },
  };
}

/** `permitir(ip, celular)`: un celular que esa IP ya usó en la ventana siempre pasa; uno nuevo solo si no llegó al tope de celulares distintos. */
export function crearLimiteCelulares(max = MAX_CELULARES_IP_HORA, ventanaMs = HORA_MS) {
  const porIp = new Map<string, Map<string, number>>();
  return {
    permitir(ip: string, celular: string, ahora = Date.now()): boolean {
      const vistos = porIp.get(ip) ?? new Map<string, number>();
      for (const [c, t] of vistos) if (ahora - t >= ventanaMs) vistos.delete(c);
      const conocido = vistos.has(celular);
      if (!conocido && vistos.size >= max) {
        porIp.set(ip, vistos);
        return false;
      }
      if (!conocido) vistos.set(celular, ahora);
      porIp.set(ip, vistos);
      if (porIp.size > 5000) for (const [k, v] of porIp) if (v.size === 0) porIp.delete(k);
      return true;
    },
  };
}

/** La IP de quien llama, de las cabeceras que pone la plataforma (Vercel). Si no hay, una clave común para que igual haya tope. */
export function ipDe(cabeceras: { get(nombre: string): string | null }): string {
  const reenviada = cabeceras.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = reenviada || cabeceras.get("x-real-ip")?.trim() || "desconocida";
  return ip.slice(0, 64);
}

/** Solo se aceptan llamadas de la propia web: el navegador marca `Sec-Fetch-Site`; una llamada de otro sitio no pasa. Sin la cabecera (curl, pruebas) sigue la verificación de siempre. */
export function origenPermitido(cabeceras: { get(nombre: string): string | null }): boolean {
  const sitio = cabeceras.get("sec-fetch-site");
  return !sitio || sitio === "same-origin" || sitio === "same-site" || sitio === "none";
}
