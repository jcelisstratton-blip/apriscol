import { z } from "zod";

/**
 * Chat de la web del asistente de atención al cliente: reglas y textos compartidos por la ruta del servidor (`/api/asistente`), la orquestación
 * (`lib/asistente/atender.ts`) y la hoja del navegador. Nada aquí toca la base ni la IA. Ver `docs/modulos/asistente-chat.md`.
 */

/** Soporte humano (base de conocimiento, sección 13): por correo, en horario de oficina. */
export const CORREO_SOPORTE = "apriscol.oficial@gmail.com";
export const HORARIO_SOPORTE = "de 8 a. m. a 5 p. m.";

/** Lo más largo que puede ser una pregunta (la base del CRM recorta a 2.000, pero el chat es de mensajes cortos). */
export const MAX_PREGUNTA = 600;
/** Cuántos turnos anteriores viajan a la IA para que entienda «¿y eso cuánto cuesta?». Los guarda el navegador, no la base. */
export const MAX_HISTORIAL = 8;
export const MAX_TEXTO_HISTORIAL = 1200;
/** Lo más largo que se acepta de una respuesta de la IA. */
export const MAX_RESPUESTA = 2000;

export const SALUDO = `Hola, soy el asistente virtual de Apriscol (una IA). Te ayudo con lo que hace Apriscol y cómo se usa. Puedo equivocarme: si es algo importante, escríbele al equipo a ${CORREO_SOPORTE}.`;

export type TurnoChat = { rol: "usuario" | "asistente"; texto: string };

/** Quita caracteres de control (Postgres no admite el NUL) y espacios sobrantes; deja los saltos de línea. */
export function limpiarTexto(t: string): string {
  return t.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").replace(/\r\n?/g, "\n").trim();
}

const texto = (max: number) => z.string().transform(limpiarTexto).pipe(z.string().min(1).max(max));

const base = {
  conversacion: z.uuid(),
  idPeticion: z.uuid(),
  celular: z.string().max(40).optional(),
  avisoVersion: z.string().max(60).optional(),
};
const turno = z.object({ rol: z.enum(["usuario", "asistente"]), texto: z.string().transform(limpiarTexto).pipe(z.string().max(MAX_TEXTO_HISTORIAL)) });

/** Lo que manda el navegador. El `userId` NUNCA viaja aquí: sale de la sesión verificada en el servidor. */
export const EntradaChat = z.discriminatedUnion("accion", [
  z.object({ accion: z.literal("preguntar"), mensaje: texto(MAX_PREGUNTA), historial: z.array(turno).max(MAX_HISTORIAL).default([]), ...base }),
  z.object({ accion: z.literal("persona"), ...base }),
]);
export type EntradaChat = z.infer<typeof EntradaChat>;

/** El cupo que se le dice a quien chatea. Solo con sesión se detalla (tope y periodo); con el celular solo cuántas le quedan. */
export type CupoChat = { restantes: number; tope?: number; periodo?: "dia" | "total"; ilimitado?: boolean };

/** Un video que acompaña la respuesta: se muestra como botón, sin escribir la dirección. */
export type VideoChat = { titulo: string; url: string };

export type RespuestaChat =
  | { estado: "ok"; respuesta: string; persona: boolean; cupo: CupoChat; video?: VideoChat }
  | { estado: "tope"; mensaje: string; cupo: CupoChat }
  | { estado: "pedir_celular"; motivo: "falta" | "invalido" }
  | { estado: "persona"; mensaje: string }
  | { estado: "error"; mensaje: string }
  | { estado: "en_curso"; mensaje: string }
  | { estado: "no_disponible"; mensaje: string };

/** Lo que responde `/api/asistente/voz`: el texto del audio, o por qué no se pudo. */
export type RespuestaVoz =
  | { estado: "ok"; texto: string }
  | { estado: "tope"; mensaje: string; cupo: CupoChat }
  | { estado: "pedir_celular"; motivo: "falta" | "invalido" }
  | { estado: "error" | "invalido" | "demasiadas" | "no_disponible"; mensaje: string };

export const MENSAJE_PERSONA = "Anoté que quieres hablar con una persona. La atención es por correo y en horario de oficina: escríbele al equipo y te responden por ahí.";
export const MENSAJE_NO_DISPONIBLE = `El asistente no está disponible por ahora. Escríbele al equipo a ${CORREO_SOPORTE} (${HORARIO_SOPORTE}).`;
export const MENSAJE_ERROR = `No pude responderte en este momento. Inténtalo de nuevo en un rato o escríbele al equipo a ${CORREO_SOPORTE} (${HORARIO_SOPORTE}).`;
export const MENSAJE_EN_CURSO = "Ya estoy respondiendo esa pregunta. Dame un momento.";
export const MENSAJE_DEMASIADAS = "Estás escribiendo muy seguido. Espera un momento y vuelve a intentar.";

/** El mensaje cuando se acaban las preguntas. Se responde sin llamar a la IA. */
export function mensajeTope(cupo: { con_plan: boolean; tope: number; periodo: "dia" | "total" }): string {
  const ayuda = `Para más ayuda, escríbele al equipo a ${CORREO_SOPORTE} (${HORARIO_SOPORTE}).`;
  if (cupo.periodo === "dia") return `Hoy ya usaste tus ${cupo.tope} preguntas. Mañana puedes volver a preguntar. ${ayuda}`;
  return `Ya usaste tus ${cupo.tope} preguntas del asistente. Con una finca con plan tienes más preguntas cada día: entra con tu cuenta y sigue por aquí. ${ayuda}`;
}

/**
 * El tope para quien solo dio un celular (que no se verifica): no dice cuántas preguntas da su cupo ni si es por día o en total, para que escribir el número de otra
 * persona no revele si tiene un plan. Quien tiene sesión recibe el de `mensajeTope`.
 */
export function mensajeTopeGenerico(): string {
  return `Ya usaste las preguntas que tienes disponibles por ahora. Si tienes una finca con plan, entra con tu cuenta para seguir. Para más ayuda, escríbele al equipo a ${CORREO_SOPORTE} (${HORARIO_SOPORTE}).`;
}

/** «Te quedan 4 preguntas» / «Hoy te quedan 14 de 15». */
export function textoRestantes(c: CupoChat): string {
  if (c.ilimitado) return "Sin límite de preguntas";
  const n = Math.max(c.restantes, 0);
  const cuantas = n === 1 ? "1 pregunta" : `${n} preguntas`;
  if (c.periodo === "dia" && c.tope) return `Hoy te quedan ${n} de ${c.tope}`;
  return `Te quedan ${cuantas}`;
}

/** La IA puede cerrar su respuesta con esta marca cuando el caso es de una persona (reclamo, pagos, problema para entrar…). Se quita antes de mostrarla. */
export const MARCA_PERSONA = "[[PERSONA]]";

/** Separa el texto de la respuesta de la marca de «pasar a una persona». */
export function separarMarcaPersona(t: string): { texto: string; persona: boolean } {
  const persona = t.includes(MARCA_PERSONA);
  return { texto: t.split(MARCA_PERSONA).join("").trim(), persona };
}

/** La IA puede añadir `[[VIDEO:n]]` para acompañar la respuesta con el tutorial número n. Se quita siempre; vale la primera. */
export function separarMarcaVideo(t: string): { texto: string; video: number | null } {
  const primera = /\[\[VIDEO:\s*(\d{1,3})\s*\]\]/.exec(t);
  return { texto: t.replace(/\[\[VIDEO:[^\]]*\]\]/g, "").trim(), video: primera ? Number(primera[1]) : null };
}

/**
 * Parte una respuesta larga en párrafos cortos para que no se vea como un bloque. Si la IA ya separó con una línea en blanco, se respeta; si no,
 * agrupa las oraciones de a dos (hasta ~190 caracteres) y deja la pregunta final («¿Te ayudo con otra duda?») sola. Una oración nunca se corta por la
 * mitad: el corte solo ocurre tras `.`, `!` o `?` seguidos de una mayúscula o un signo de apertura (así «8 a. m.» o «3,6» quedan enteros).
 */
export function partirEnParrafos(texto: string): string {
  const t = texto.replace(/\r\n?/g, "\n").trim();
  if (/\n\s*\n/.test(t) || t.length <= 200) return t.replace(/\n{3,}/g, "\n\n");
  const oraciones = t.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/u).map((o) => o.trim()).filter(Boolean);
  if (oraciones.length < 2) return t;
  const parrafos: string[] = [];
  let actual = "";
  let cuantas = 0;
  const cerrar = () => {
    if (actual) parrafos.push(actual);
    actual = "";
    cuantas = 0;
  };
  oraciones.forEach((o, i) => {
    const preguntaFinal = i === oraciones.length - 1 && o.startsWith("¿") && o.length <= 90;
    if (preguntaFinal) cerrar();
    else if (actual && (cuantas >= 2 || actual.length + o.length > 190)) cerrar();
    actual = actual ? `${actual} ${o}` : o;
    cuantas += 1;
    if (preguntaFinal) cerrar();
  });
  cerrar();
  return parrafos.join("\n\n");
}

/** Rutas donde el chat no se ofrece: el modo sin señal (no hay red). El espacio del superadmin (`/admin`) sí lo lleva: es donde llega el administrador, que pregunta sin tope. */
export const RUTAS_SIN_CHAT = ["/campo"];

export function chatVisibleEn(ruta: string): boolean {
  return !RUTAS_SIN_CHAT.some((r) => ruta === r || ruta.startsWith(`${r}/`));
}
