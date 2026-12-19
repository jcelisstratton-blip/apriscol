import "server-only";
import { clienteServicio } from "@/lib/notificaciones/servidor";
import type { EstadoBot, ReservaBot } from "@/lib/asistente/crm";
import { CATEGORIA_FORMULARIO_AFILIACION, armarDatosVivos, limpiarReglamento, type DatosVivos, type ReglamentoIA } from "@/lib/asistente/datos";
import { crearClienteServidor } from "@/lib/supabase/server";

/**
 * Lo que usa el servidor del asistente (el chat de la web; después WhatsApp) para registrar contactos y preguntas en el CRM. Corre con la llave secreta
 * de Supabase (`SUPABASE_SECRET_KEY`, la misma del bot de Telegram): las funciones `bot_*` solo las ejecuta `service_role`. Nunca desde el navegador.
 *
 * Flujo de cada mensaje: `identificar` (con la sesión de la persona si la tiene abierta; si no, con el celular que dio) → si `restantes` es 0, el bot
 * responde el mensaje de tope sin llamar a la IA → `reservarPregunta` (comprueba el cupo y la deja pendiente) → la IA responde → `guardarRespuesta`
 * (o con `error`, que devuelve la pregunta al cupo). Si la persona pide hablar con alguien: `pasarAPersona`.
 */

export type Canal = "web" | "whatsapp";

function cliente() {
  const llave = process.env.SUPABASE_SECRET_KEY;
  if (!llave) throw new Error("Falta configurar SUPABASE_SECRET_KEY en el servidor.");
  return clienteServicio(llave);
}

/**
 * Identifica a quien escribe y devuelve su cupo. `userId` SOLO cuando sale de la sesión verificada en el servidor (nunca de lo que mande el navegador).
 * `avisoVersion`: la versión del aviso de datos que se le mostró al pedirle el celular; queda como constancia en el contacto.
 * El celular no se verifica: a quien se identificó solo con el celular, nunca se le muestra el historial ni datos de una cuenta (solo con sesión).
 */
export async function identificar(datos: { canal: Canal; celular?: string | null; userId?: string | null; avisoVersion?: string | null; nombre?: string | null }): Promise<EstadoBot> {
  const { data, error } = await cliente().rpc("bot_identificar", {
    p_canal: datos.canal,
    p_celular: datos.celular ?? null,
    p_user: datos.userId ?? null,
    p_aviso_version: datos.avisoVersion ?? null,
    p_nombre: datos.nombre ?? null,
  });
  if (error || !data) throw new Error(`[apriscol:asistente] identificar: ${error?.message ?? "sin respuesta"}`);
  return data as EstadoBot;
}

/** Reserva una pregunta antes de llamar a la IA. `permitida = false`: ya no tiene cupo (queda anotada como «sin cupo»). `clientRequestId` evita duplicados. */
export async function reservarPregunta(datos: { contactoId: string; conversacion: string; canal: Canal; pregunta: string; clientRequestId?: string | null }): Promise<ReservaBot> {
  const { data, error } = await cliente().rpc("bot_reservar_pregunta", {
    p_contacto: datos.contactoId,
    p_conversacion: datos.conversacion,
    p_canal: datos.canal,
    p_pregunta: datos.pregunta,
    p_client_request_id: datos.clientRequestId ?? null,
  });
  if (error || !data) throw new Error(`[apriscol:asistente] reservar: ${error?.message ?? "sin respuesta"}`);
  return data as ReservaBot;
}

/** Guarda la respuesta de la IA; con `error`, la pregunta queda como fallida y no cuenta en el cupo. `false` si la pregunta ya no estaba pendiente. */
export async function guardarRespuesta(mensajeId: string, respuesta: string | null, error?: string | null): Promise<boolean> {
  const { data, error: err } = await cliente().rpc("bot_guardar_respuesta", { p_mensaje: mensajeId, p_respuesta: respuesta, p_error: error ?? null });
  if (err) throw new Error(`[apriscol:asistente] guardar respuesta: ${err.message}`);
  return Boolean(data);
}

/** La persona pidió hablar con alguien o el bot no pudo resolver: el contacto queda «Con una persona» y el motivo, como nota. */
export async function pasarAPersona(contactoId: string, motivo: string): Promise<void> {
  const { error } = await cliente().rpc("bot_pasar_a_persona", { p_contacto: contactoId, p_motivo: motivo });
  if (error) throw new Error(`[apriscol:asistente] pasar a persona: ${error.message}`);
}

/**
 * ¿Esta persona (con su sesión verificada) tiene una finca afiliada a FEDEANCO? Solo así el asistente le cuenta las sanciones del Reglamento. Con solo el celular, nunca:
 * el celular no se verifica.
 */
export async function esAfiliadoFedeanco(userId: string | null): Promise<boolean> {
  if (!userId) return false;
  const { data } = await (await crearClienteServidor()).from("fincas").select("id").eq("tarifa", "afiliado_fedeanco").limit(1);
  return (data?.length ?? 0) > 0;
}

/**
 * Lo que dice el Reglamento de FEDEANCO de esta pregunta, leído de la base con `reglamento_para_bot` (solo servidor). Si la función no existe en esta base
 * o falla, el asistente sigue sin esa parte: `undefined`.
 */
async function reglamentoDe(pregunta: string, afiliado: boolean): Promise<ReglamentoIA | undefined> {
  // La función vive en la base de FEDEANCO y aún no está en los tipos generados.
  const sb = cliente() as unknown as { rpc(n: string, a: object): PromiseLike<{ data: unknown; error: { message: string } | null }> };
  const { data, error } = await sb.rpc("reglamento_para_bot", { p_pregunta: pregunta.slice(0, 700), p_afiliado: afiliado, p_limite: 6 });
  if (error) throw new Error(`[apriscol:asistente] reglamento: ${error.message}`);
  return limpiarReglamento(data);
}

/** Los formularios de FEDEANCO, el valor de la afiliación y lo que el Reglamento dice de la pregunta, como están ahora. Son datos de la federación, no de una persona ni de una finca. */
export async function datosEnVivo(ctx?: { pregunta: string; userId: string | null }): Promise<DatosVivos> {
  const supabase = cliente();
  const reglamento = ctx?.pregunta
    ? esAfiliadoFedeanco(ctx.userId).catch(() => false).then((a) => reglamentoDe(ctx.pregunta, a)).catch((e) => { console.error(String(e instanceof Error ? e.message : e).slice(0, 200)); return undefined; })
    : Promise.resolve(undefined);
  const [formularios, afiliacion] = await Promise.all([
    supabase.from("formularios").select("codigo, descripcion, observaciones, valor, anio").order("codigo").limit(200),
    supabase.from("tarifas_afiliacion").select("afiliacion").eq("categoria", CATEGORIA_FORMULARIO_AFILIACION).maybeSingle(),
  ]);
  const error = formularios.error ?? afiliacion.error;
  if (error) throw new Error(`[apriscol:asistente] formularios: ${error.message}`);
  const datos = armarDatosVivos(formularios.data ?? [], afiliacion.data?.afiliacion ?? null);
  const r = await reglamento;
  return r ? { ...datos, reglamento: r } : datos;
}
