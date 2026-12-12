import { z } from "zod";
import { MAX_RESPUESTA, type TurnoChat } from "@/lib/asistente/chat";
import type { DatosVivos, VideoIA } from "@/lib/asistente/datos";

/**
 * El puente con la IA del asistente. El servidor de la web no sabe qué modelo responde: llama a un **proveedor** con la pregunta y los turnos anteriores y recibe un
 * texto. Hoy el proveedor es un flujo de n8n por webhook (`ASISTENTE_WEBHOOK_URL` + `ASISTENTE_WEBHOOK_CLAVE`, variables del servidor; nunca en el repo ni con
 * `NEXT_PUBLIC_`). Así la base de conocimiento y el modelo viven en el flujo (carpeta `Chatbots/apriscol`) y se cambian sin desplegar la web, y WhatsApp reutilizará el mismo flujo.
 *
 * A la IA NO viaja nada que identifique a la persona (ni celular, ni cuenta, ni correo): solo la pregunta, los turnos anteriores y el id de la conversación (un uuid al azar).
 * Contrato del webhook (POST, JSON) — ver `docs/modulos/asistente-chat.md`:
 *   entrada  { canal: "web", conversacion, pregunta, historial: [{ rol: "usuario" | "asistente", texto }], datos?, videos? }  (ver `datos.ts`)
 *   salida   { respuesta: string, pasar_a_persona?: boolean }
 */

export type PedidoIA = { canal: "web" | "whatsapp"; conversacion: string; pregunta: string; historial: TurnoChat[]; datos?: DatosVivos; videos?: VideoIA[] };
export type RespuestaIA = { texto: string; pasarAPersona: boolean };
export type ProveedorIA = { responder(pedido: PedidoIA): Promise<RespuestaIA> };

/** Cuánto se espera al flujo antes de rendirse (la ruta del servidor tiene `maxDuration = 30`). */
export const ESPERA_IA_MS = 25_000;

const SalidaWebhook = z.object({ respuesta: z.string().max(MAX_RESPUESTA * 4), pasar_a_persona: z.boolean().optional() });

/** Solo `https` (o `http` en localhost, para probar). */
export function urlWebhookValida(valor: string | undefined): URL | null {
  if (!valor) return null;
  try {
    const u = new URL(valor.trim());
    const local = u.hostname === "localhost" || u.hostname === "127.0.0.1" || u.hostname === "[::1]";
    return u.protocol === "https:" || (u.protocol === "http:" && local) ? u : null;
  } catch {
    return null;
  }
}

type Entorno = { ASISTENTE_WEBHOOK_URL?: string; ASISTENTE_WEBHOOK_CLAVE?: string };

/** Proveedor por webhook, o `null` si no está configurado (el chat responde «no disponible» sin registrar nada). */
export function proveedorWebhook(env: Entorno, llamar: typeof fetch = fetch, esperaMs = ESPERA_IA_MS): ProveedorIA | null {
  const url = urlWebhookValida(env.ASISTENTE_WEBHOOK_URL);
  const clave = env.ASISTENTE_WEBHOOK_CLAVE?.trim();
  if (!url || !clave) return null;
  return {
    async responder(pedido) {
      const control = new AbortController();
      const reloj = setTimeout(() => control.abort(), esperaMs);
      try {
        const r = await llamar(url, {
          method: "POST",
          headers: { "content-type": "application/json", "x-apriscol-clave": clave },
          body: JSON.stringify(pedido),
          signal: control.signal,
          cache: "no-store",
          redirect: "error",
        });
        if (!r.ok) throw new Error(`El flujo respondió ${r.status}.`);
        const salida = SalidaWebhook.safeParse(await r.json().catch(() => null));
        if (!salida.success) throw new Error("El flujo devolvió algo que no se entiende.");
        return { texto: salida.data.respuesta, pasarAPersona: salida.data.pasar_a_persona === true };
      } finally {
        clearTimeout(reloj);
      }
    },
  };
}

export function proveedorDesdeEntorno(): ProveedorIA | null {
  return proveedorWebhook({ ASISTENTE_WEBHOOK_URL: process.env.ASISTENTE_WEBHOOK_URL, ASISTENTE_WEBHOOK_CLAVE: process.env.ASISTENTE_WEBHOOK_CLAVE });
}

/** ¿Hay un proveedor configurado? (para mostrar u ocultar el botón del chat). */
export function asistenteConfigurado(): boolean {
  return proveedorDesdeEntorno() !== null;
}
