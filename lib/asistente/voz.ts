/**
 * Mensaje de voz del chat del asistente: la voz la convierte en texto el reconocimiento del propio navegador (Web Speech API). A Apriscol nunca llega
 * audio: solo el texto, que la persona revisa antes de enviar. Aquí van las reglas puras; el micrófono lo maneja `useDictado`.
 */

export const IDIOMA_DICTADO = "es-CO";

/** Lo justo de la API del navegador que usa el chat (TypeScript no la trae). */
export type Reconocedor = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};

/** El reconocedor del navegador, o null si no sabe dictar (entonces no se muestra el micrófono). */
export function claseReconocedor(ventana: unknown): (new () => Reconocedor) | null {
  const v = ventana as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown } | undefined;
  const clase = v?.SpeechRecognition ?? v?.webkitSpeechRecognition;
  return typeof clase === "function" ? (clase as new () => Reconocedor) : null;
}

/** Lo que queda en el campo: lo que ya estaba escrito más lo dictado, sin pasar del máximo de una pregunta. */
export function unirDictado(previo: string, partes: string[], max: number): string {
  const dictado = partes.join(" ").replace(/\s+/g, " ").trim();
  if (!dictado) return previo;
  const antes = previo.trimEnd();
  const todo = antes ? `${antes} ${dictado}` : dictado.charAt(0).toLocaleUpperCase("es-CO") + dictado.slice(1);
  return todo.slice(0, max);
}

/** Qué decirle a la persona cuando el navegador no pudo dictar. Vacío = no hay nada que avisar (ella misma lo detuvo). */
export function mensajeErrorDictado(codigo: string): string {
  switch (codigo) {
    case "aborted":
      return "";
    case "not-allowed":
      return "No tengo permiso para usar el micrófono. Actívalo en los permisos del sitio, o escribe tu pregunta.";
    case "no-speech":
      return "No te escuché. Toca el micrófono y habla otra vez.";
    case "audio-capture":
      return "No encontré un micrófono. Escribe tu pregunta.";
    case "network":
      return "No pude convertir tu voz en texto por la señal. Inténtalo de nuevo o escribe tu pregunta.";
    default:
      return "Aquí no se puede dictar. Usa el micrófono de tu teclado o escribe tu pregunta.";
  }
}
