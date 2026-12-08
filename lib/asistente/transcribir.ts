import { z } from "zod";
import { limpiarTexto, MAX_PREGUNTA } from "@/lib/asistente/chat";
import { urlWebhookValida } from "@/lib/asistente/ia";
import { extensionDeAudio } from "@/lib/asistente/voz";

/**
 * El puente con el servicio que convierte audio en texto (Whisper). Habla el formato de OpenAI, que también sirve Groq: se cambia de servicio con las
 * variables del servidor `ASISTENTE_VOZ_CLAVE` (obligatoria), `ASISTENTE_VOZ_URL` y `ASISTENTE_VOZ_MODELO`. Sin la clave no se ofrece el micrófono.
 * Al servicio solo viaja el audio: ni celular, ni cuenta.
 */

export const URL_VOZ_POR_DEFECTO = "https://api.openai.com/v1/audio/transcriptions";
export const MODELO_VOZ_POR_DEFECTO = "whisper-1";
export const ESPERA_VOZ_MS = 20_000;

/** Devuelve el texto del audio (vacío si no se entiende nada). */
export type Transcriptor = (audio: Blob) => Promise<string>;

type Entorno = { ASISTENTE_VOZ_CLAVE?: string; ASISTENTE_VOZ_URL?: string; ASISTENTE_VOZ_MODELO?: string };

const Salida = z.object({ text: z.string() });

/** Whisper, ante un silencio, a veces «oye» los créditos de unos subtítulos: eso no es una pregunta. */
const RUIDO = /amara\.org|subt[ií]tulos (realizados|por la comunidad)/i;

export function transcriptorDe(env: Entorno, llamar: typeof fetch = fetch, esperaMs = ESPERA_VOZ_MS): Transcriptor | null {
  const clave = env.ASISTENTE_VOZ_CLAVE?.trim();
  const url = urlWebhookValida(env.ASISTENTE_VOZ_URL?.trim() || URL_VOZ_POR_DEFECTO);
  if (!clave || !url) return null;
  const modelo = env.ASISTENTE_VOZ_MODELO?.trim() || MODELO_VOZ_POR_DEFECTO;
  return async (audio) => {
    const cuerpo = new FormData();
    cuerpo.append("file", audio, `audio.${extensionDeAudio(audio.type) ?? "webm"}`);
    cuerpo.append("model", modelo);
    cuerpo.append("language", "es");
    cuerpo.append("response_format", "json");
    const r = await llamar(url, {
      method: "POST",
      headers: { authorization: `Bearer ${clave}` },
      body: cuerpo,
      signal: AbortSignal.timeout(esperaMs),
      cache: "no-store",
      redirect: "error",
    });
    if (!r.ok) throw new Error(`La transcripción respondió ${r.status}.`);
    const salida = Salida.safeParse(await r.json().catch(() => null));
    if (!salida.success) throw new Error("La transcripción devolvió algo que no se entiende.");
    const texto = limpiarTexto(salida.data.text).slice(0, MAX_PREGUNTA);
    return RUIDO.test(texto) ? "" : texto;
  };
}

export function transcriptorDesdeEntorno(): Transcriptor | null {
  return transcriptorDe({ ASISTENTE_VOZ_CLAVE: process.env.ASISTENTE_VOZ_CLAVE, ASISTENTE_VOZ_URL: process.env.ASISTENTE_VOZ_URL, ASISTENTE_VOZ_MODELO: process.env.ASISTENTE_VOZ_MODELO });
}
