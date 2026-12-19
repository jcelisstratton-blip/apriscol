import { TOPE_ADMINISTRADOR, TOPE_SIN_PLAN, normalizarCelular, type EstadoBot, type ReservaBot } from "@/lib/asistente/crm";
import { AVISO_VERSION } from "@/lib/asistente/aviso";
import {
  MAX_RESPUESTA,
  MENSAJE_EN_CURSO,
  MENSAJE_ERROR,
  MENSAJE_PERSONA,
  mensajeTope,
  mensajeTopeGenerico,
  separarMarcaPersona,
  separarMarcaVideo,
  limpiarTexto,
  type CupoChat,
  type EntradaChat,
  type RespuestaChat,
  type VideoChat,
} from "@/lib/asistente/chat";
import { videoPorNumero, videosParaIA, type DatosVivos } from "@/lib/asistente/datos";
import type { PedidoIA, ProveedorIA } from "@/lib/asistente/ia";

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
  /** Formularios y valores de la federación leídos en el momento. Si falla, se pregunta sin ellos. */
  datos?(ctx: { pregunta: string; userId: string | null }): Promise<DatosVivos>;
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

/** Pregunta a la IA con los datos del momento y separa las marcas de la respuesta. `null` si no dijo nada. */
async function preguntarIA(pedido: PedidoIA, d: Dependencias, userId: string | null): Promise<{ texto: string; persona: boolean; video: VideoChat | null } | null> {
  let datos: DatosVivos | undefined;
  try {
    datos = await d.datos?.({ pregunta: pedido.pregunta, userId });
  } catch (e) {
    d.registrar?.("[apriscol:asistente] datos en vivo", e instanceof Error ? e.message : String(e));
  }
  const r = await d.ia.responder({ ...pedido, ...(datos ? { datos } : {}), videos: videosParaIA() });
  const sinVideo = separarMarcaVideo(limpiarTexto(r.texto));
  const sep = separarMarcaPersona(sinVideo.texto.slice(0, MAX_RESPUESTA + 20));
  const texto = sep.texto.slice(0, MAX_RESPUESTA);
  if (!texto) return null;
  const persona = sep.persona || r.pasarAPersona;
  // Quien pasa a una persona (reclamo, pagos…) no necesita un video.
  return { texto, persona, video: persona || sinVideo.video === null ? null : videoPorNumero(sinVideo.video) };
}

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

  // El administrador de la plataforma (solo con su sesión; un celular nunca da este permiso) pregunta sin tope: no gasta cupo (la base le da un tope enorme).
  // Su conversación queda en el CRM como la de cualquiera, para poder revisarla; solo no se le pasa a «una persona» si la IA falla.
  const pregunta = entrada.accion === "preguntar" ? entrada : null;
  const admin = Boolean(userId && pregunta && (await d.esAdministrador?.(userId).catch(() => false)));

  /** Responde sin tocar el CRM: último recurso del administrador si la base no deja registrar (así nunca se queda sin respuesta). */
  const responderSinGuardar = async (): Promise<RespuestaChat> => {
    if (!pregunta) return { estado: "error", mensaje: MENSAJE_ERROR };
    try {
      const s = await preguntarIA({ canal: "web", conversacion: pregunta.conversacion, pregunta: pregunta.mensaje, historial: pregunta.historial }, d, userId);
      if (s) return { estado: "ok", respuesta: s.texto, persona: s.persona, video: s.video ?? undefined, cupo: cupoVisible({ restantes: 0, tope: 0, periodo: "total", ilimitado: true }, true) };
    } catch (e) {
      aviso("[apriscol:asistente] la IA falló (administrador)", e);
    }
    return { estado: "error", mensaje: MENSAJE_ERROR };
  };

  let estado: EstadoBot;
  try {
    estado = await d.identificar({ canal: "web", celular, userId, avisoVersion });
  } catch (e) {
    if (!admin) throw e;
    aviso("[apriscol:asistente] identificar (administrador)", e);
    return responderSinGuardar();
  }

  // 2. Pidió una persona: queda anotado y se le dice cómo escribir. No gasta cupo ni IA, y no exige el celular.
  if (entrada.accion === "persona") {
    await d.pasarAPersona(estado.contacto_id, "Pidió hablar con una persona desde el chat de la web.");
    return { estado: "persona", mensaje: MENSAJE_PERSONA };
  }

  // El tope enorme de la cuenta del administrador solo vale con SU sesión verificada. Quien llegue a ese contacto por otra vía (por ejemplo, escribiendo su celular)
  // no gana preguntas ilimitadas: se le trata como a cualquiera que ya no tiene cupo y no se llama a la IA.
  if (!admin && estado.tope >= TOPE_ADMINISTRADOR) return { estado: "tope", mensaje: mensajeTopeGenerico(), cupo: cupoVisible({ restantes: 0, tope: 0, periodo: "total" }, false) };

  // Sin plan, como mínimo el celular (regla del dueño); con plan no se pide nada (ni al administrador de la plataforma).
  if (!admin && !estado.con_plan && !estado.tiene_celular && !celular) return { estado: "pedir_celular", motivo: "falta" };

  // 3. Se guarda SIEMPRE la pregunta antes de llamar a la IA (`reservarPregunta`); si ya no tiene cupo queda anotada como «sin cupo» (para verla en el CRM)
  //    y se responde el mensaje de tope SIN llamar a la IA.
  let reserva: ReservaBot;
  try {
    reserva = await d.reservarPregunta({ contactoId: estado.contacto_id, conversacion: entrada.conversacion, canal: "web", pregunta: entrada.mensaje, clientRequestId: entrada.idPeticion });
  } catch (e) {
    if (!admin) throw e;
    aviso("[apriscol:asistente] reservar (administrador)", e);
    return responderSinGuardar();
  }
  if (!reserva.permitida) {
    // Al administrador la base debe darle un tope enorme; si todavía no lo hace, contesta igual (sin guardar) en vez de toparlo.
    if (admin) return responderSinGuardar();
    return { estado: "tope", mensaje: textoTope(reserva, conSesion), cupo: cupoVisible(reserva, conSesion) };
  }
  if (reserva.repetida) return { estado: "en_curso", mensaje: MENSAJE_EN_CURSO };

  // 4. La IA. Si falla, la pregunta vuelve al cupo y el caso pasa a una persona.
  let salida: Awaited<ReturnType<typeof preguntarIA>> = null;
  try {
    salida = await preguntarIA({ canal: "web", conversacion: entrada.conversacion, pregunta: entrada.mensaje, historial: entrada.historial }, d, userId);
  } catch (e) {
    aviso("[apriscol:asistente] la IA falló", e);
  }
  if (!salida) {
    await d.guardarRespuesta(reserva.mensaje_id, null, "La IA no respondió.").catch((e) => aviso("[apriscol:asistente] guardar error", e));
    // El administrador está probando: una falla técnica suya no lo pasa a «una persona» ni deja notas.
    if (!admin) await d.pasarAPersona(estado.contacto_id, "El asistente no pudo responder (falla técnica).").catch((e) => aviso("[apriscol:asistente] pasar a persona", e));
    return { estado: "error", mensaje: MENSAJE_ERROR };
  }

  // Si no se pudo guardar, se reintenta una vez; si aun así falla, la persona igual recibe su respuesta (la pregunta queda pendiente y deja de contar a los 10 minutos).
  const respuestaFinal = salida.texto;
  await d.guardarRespuesta(reserva.mensaje_id, respuestaFinal).catch(async (e) => {
    aviso("[apriscol:asistente] guardar respuesta (se reintenta)", e);
    await d.guardarRespuesta(reserva.mensaje_id, respuestaFinal).catch((e2) => aviso("[apriscol:asistente] guardar respuesta", e2));
  });
  if (salida.persona && !admin) await d.pasarAPersona(estado.contacto_id, "El asistente indicó que el caso es de una persona.").catch((e) => aviso("[apriscol:asistente] pasar a persona", e));
  const cupo = admin ? cupoVisible({ restantes: 0, tope: 0, periodo: "total", ilimitado: true }, true) : cupoVisible(reserva, conSesion);
  return { estado: "ok", respuesta: salida.texto, persona: salida.persona, video: salida.video ?? undefined, cupo };
}
