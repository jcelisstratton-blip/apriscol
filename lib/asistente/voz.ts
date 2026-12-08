/**
 * Audios del chat del asistente: reglas puras que comparten el navegador (grabar) y el servidor (recibir y transcribir). La persona graba, el servidor
 * convierte el audio en texto (`transcribir.ts`) y desde ahí es un mensaje como cualquier otro. El audio no se guarda.
 */

export const MAX_SEGUNDOS_AUDIO = 60;
export const MIN_MILISEGUNDOS_AUDIO = 800;
/** Un minuto de iPhone (AAC) ronda 1 MB; Vercel no deja pasar más de 4,5 MB. */
export const MAX_BYTES_AUDIO = 3 * 1024 * 1024;
export const MAX_AUDIOS_IP_HORA = 20;

/** En el orden en que se prefieren: Android y computador graban webm; iPhone, mp4. */
export const FORMATOS_AUDIO = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"];

const EXTENSIONES: Record<string, string> = { "audio/webm": "webm", "audio/mp4": "mp4", "audio/ogg": "ogg", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/x-m4a": "m4a" };

/** La extensión del archivo según su tipo, o null si no es un audio que se acepte. El servicio de transcripción reconoce el formato por el nombre. */
export function extensionDeAudio(tipo: string): string | null {
  return EXTENSIONES[tipo.split(";")[0].trim().toLowerCase()] ?? null;
}

/** «0:07». */
export function duracionLegible(segundos: number): string {
  return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`;
}

/** Qué decirle a la persona cuando el celular no deja grabar (`name` del error de `getUserMedia`). */
export function mensajeErrorMicrofono(nombre: string): string {
  if (nombre === "NotAllowedError" || nombre === "SecurityError") return "No tengo permiso para usar el micrófono. Actívalo en los permisos del sitio, o escribe tu pregunta.";
  if (nombre === "NotFoundError") return "No encontré un micrófono. Escribe tu pregunta.";
  return "No pude grabar. Inténtalo de nuevo o escribe tu pregunta.";
}

export const MENSAJE_AUDIO_CORTO = "El audio quedó muy corto. Toca el micrófono, habla y toca enviar.";
export const MENSAJE_AUDIO_VACIO = "No alcancé a entender el audio. Grábalo de nuevo o escribe tu pregunta.";
export const MENSAJE_AUDIO_INVALIDO = "No pude recibir ese audio. Graba uno de menos de un minuto o escribe tu pregunta.";
export const MENSAJE_AUDIO_FALLO = "No pude convertir tu audio en texto. Inténtalo de nuevo o escribe tu pregunta.";
