import { TOPE_SIN_PLAN, normalizarCelular, type EstadoBot, type ReservaBot } from "@/lib/asistente/crm";
import { AVISO_VERSION } from "@/lib/asistente/aviso";
import {
  MAX_RESPUESTA,
  MENSAJE_EN_CURSO,
  MENSAJE_ERROR,
  MENSAJE_PERSONA,
  mensajeTope,
  mensajeTopeGenerico,
  separarMarcaPersona,
  limpiarTexto,
  type CupoChat,
  type EntradaChat,
  type RespuestaChat,
} from "@/lib/asistente/chat";
import type { ProveedorIA } from "@/lib/asistente/ia";

/**
 * Lo que pasa con cada mensaje del chat, sin saber de HTTP: la ruta (`app/api/asistente/route.ts`) le pasa la entrada ya validada, el usuario de la sesión
 * verificada y las funciones reales de `servidor.ts` e `ia.ts`; las pruebas le pasan unas de mentira (una base simulada en memoria).
 *
 *   identificar → (¿falta el celular?) → si ya no le quedan preguntas, mensaje de tope SIN llamar a la IA → reservarPregunta → IA → guardarRespuesta
 *   (o con error, que devuelve la pregunta al cupo, y el caso pasa a una persona) → pasarAPersona si la persona lo pidió o la IA lo marcó.
 */

export type Dependencias = {
  identificar(d: { canal: "web"; celular: string | null; userId: string | null; avisoVersion: string | null }): Promise<EstadoBot>;
  reservarPregunta(d: { contactoId: string; conversacion: string; canal: "web"; pregunta: string; clientRequestId: string }): Promise<ReservaBot>;
  guardarRespuesta(mensajeId: string, respuesta: string | null, error?: string | null): Promise<boolean>;
  pasarAPersona(contactoId: string, motivo: string): Promise<void>;
  /** ¿La persona de esta sesión (ya verificada) administra la plataforma? Si es así pregunta sin tope y sin pasar por el CRM. */
  esAdministrador?(userId: string): Promise<boolean>;
  ia: ProveedorIA;
  /** Registro de lo que falló (sin el contenido de la conversación). */
  registrar?(marca: string, detalle: string): void;
};

/**
 * El cupo que se muestra: con sesión, completo. Solo con el celular (que no se verifica) no se debe poder saber si ese número tiene un plan: se dicen las que le quedan
 * sin pasar de las 5 de quien no lo tiene, y sin tope ni periodo.
 */
export function cupoVisible(e: Pick<EstadoBot, "restantes" | "tope" | "periodo"> & { ilimitado?: boolean }, conSesion: boolean): CupoChat {
  const restantes = Math.max(e.restantes, 0);
  if (e.ilimitado && conSesion) return { restantes: 0, ilimitado: true };
  return conSesion ? { restantes, tope: e.tope, periodo: e.periodo } : { restantes: Math.min(restantes, TOPE_SIN_PLAN) };
}

const textoTope = (e: Pick<EstadoBot, "con_plan" | "tope" | "periodo">, conSesion: boolean) =>
  conSesion ? mensajeTope({ con_plan: e.con_plan, tope: e.tope, periodo: e.periodo }) : mensajeTopeGenerico();

export async function atender(entrada: EntradaChat, userId: string | null, d: Dependencias): Promise<RespuestaChat> {
  const aviso = (m: string, e: unknown) => d.registrar?.(m, e instanceof Error ? e.message : String(e));

  // 1. Quién es. Sin sesión hace falta un celular que sirva; el que no sirve no llega a la base.
  const texto = entrada.celular?.trim() ?? "";
  const celular = texto ? normalizarCelular(texto) : null;
  if (texto && !celular) return { estado: "pedir_celular", motivo: "invalido" };
  if (!userId && !celular) return { estado: "pedir_celular", motivo: "falta" };
  // La constancia del aviso solo queda cuando la persona dio el celular viendo la versión vigente.
  const avisoVersion = celular && entrada.avisoVersion === AVISO_VERSION ? AVISO_VERSION : null;
  const conSesion = userId !== null;

  // El administrador de la plataforma (solo con su sesión; un celular nunca da este permiso) pregunta sin tope: no gasta cupo ni queda en el CRM.
  if (userId && entrada.accion === "preguntar" && (await d.esAdministrador?.(userId).catch(() => false))) {
    try {
      const r = await d.ia.responder({ canal: "web", conversacion: entrada.conversacion, pregunta: entrada.mensaje, historial: entrada.historial });
      const sep = separarMarcaPersona(limpiarTexto(r.texto).slice(0, MAX_RESPUESTA + 20));
      const t = sep.texto.slice(0, MAX_RESPUESTA);
      if (t) return { estado: "ok", respuesta: t, persona: sep.persona || r.pasarAPersona, cupo: cupoVisible({ restantes: 0, tope: 0, periodo: "total", ilimitado: true }, true) };
    } catch (e) {
      aviso("[apriscol:asistente] la IA falló (administrador)", e);
    }
    return { estado: "error", mensaje: MENSAJE_ERROR };
  }

  const estado = await d.identificar({ canal: "web", celular, userId, avisoVersion });

  // 2. Pidió una persona: queda anotado y se le dice cómo escribir. No gasta cupo ni IA, y no exige el celular.
  if (entrada.accion === "persona") {
    await d.pasarAPersona(estado.contacto_id, "Pidió hablar con una persona desde el chat de la web.");
    return { estado: "persona", mensaje: MENSAJE_PERSONA };
  }

  // Sin plan, como mínimo el celular (regla del dueño); con plan no se pide nada.
  if (!estado.con_plan && !estado.tiene_celular && !celular) return { estado: "pedir_celular", motivo: "falta" };

  // 3. Sin preguntas: el mensaje de tope, sin llamar a la IA.
  if (estado.restantes <= 0) return { estado: "tope", mensaje: textoTope(estado, conSesion), cupo: cupoVisible(estado, conSesion) };

  const reserva = await d.reservarPregunta({ contactoId: estado.contacto_id, conversacion: entrada.conversacion, canal: "web", pregunta: entrada.mensaje, clientRequestId: entrada.idPeticion });
  if (!reserva.permitida) return { estado: "tope", mensaje: textoTope(reserva, conSesion), cupo: cupoVisible(reserva, conSesion) };
  if (reserva.repetida) return { estado: "en_curso", mensaje: MENSAJE_EN_CURSO };

  // 4. La IA. Si falla, la pregunta vuelve al cupo y el caso pasa a una persona.
  let salida: { texto: string; persona: boolean } | null = null;
  try {
    const r = await d.ia.responder({ canal: "web", conversacion: entrada.conversacion, pregunta: entrada.mensaje, historial: entrada.historial });
    const limpio = limpiarTexto(r.texto).slice(0, MAX_RESPUESTA + 20);
    const sep = separarMarcaPersona(limpio);
    const texto = sep.texto.slice(0, MAX_RESPUESTA);
    if (texto) salida = { texto, persona: sep.persona || r.pasarAPersona };
  } catch (e) {
    aviso("[apriscol:asistente] la IA falló", e);
  }
  if (!salida) {
    await d.guardarRespuesta(reserva.mensaje_id, null, "La IA no respondió.").catch((e) => aviso("[apriscol:asistente] guardar error", e));
    await d.pasarAPersona(estado.contacto_id, "El asistente no pudo responder (falla técnica).").catch((e) => aviso("[apriscol:asistente] pasar a persona", e));
    return { estado: "error", mensaje: MENSAJE_ERROR };
  }

  // Si no se pudo guardar, la persona igual recibe su respuesta (la pregunta queda pendiente y deja de contar a los 10 minutos).
  await d.guardarRespuesta(reserva.mensaje_id, salida.texto).catch((e) => aviso("[apriscol:asistente] guardar respuesta", e));
  if (salida.persona) await d.pasarAPersona(estado.contacto_id, "El asistente indicó que el caso es de una persona.").catch((e) => aviso("[apriscol:asistente] pasar a persona", e));
  return { estado: "ok", respuesta: salida.texto, persona: salida.persona, cupo: cupoVisible(reserva, conSesion) };
}
