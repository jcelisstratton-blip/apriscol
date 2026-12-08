import { TOPE_ADMINISTRADOR, normalizarCelular } from "@/lib/asistente/crm";
import { AVISO_VERSION } from "@/lib/asistente/aviso";
import { mensajeTope, mensajeTopeGenerico, type RespuestaVoz } from "@/lib/asistente/chat";
import { cupoVisible, type Dependencias } from "@/lib/asistente/atender";
import type { Transcriptor } from "@/lib/asistente/transcribir";
import { MENSAJE_AUDIO_FALLO, MENSAJE_AUDIO_VACIO } from "@/lib/asistente/voz";

/**
 * Un audio del chat: primero se comprueba quién es y que le queden preguntas (transcribir cuesta dinero), y solo entonces se convierte en texto.
 * No reserva ni gasta cupo: el texto vuelve al navegador y se envía como un mensaje normal (`atender`), que es donde se cuenta.
 */
export async function atenderVoz(
  entrada: { audio: Blob; celular?: string; avisoVersion?: string },
  userId: string | null,
  d: Pick<Dependencias, "identificar" | "esAdministrador" | "registrar"> & { transcribir: Transcriptor },
): Promise<RespuestaVoz> {
  const escrito = entrada.celular?.trim() ?? "";
  const celular = escrito ? normalizarCelular(escrito) : null;
  if (escrito && !celular) return { estado: "pedir_celular", motivo: "invalido" };
  if (!userId && !celular) return { estado: "pedir_celular", motivo: "falta" };

  const admin = Boolean(userId && (await d.esAdministrador?.(userId).catch(() => false)));
  const avisoVersion = celular && entrada.avisoVersion === AVISO_VERSION ? AVISO_VERSION : null;
  try {
    const e = await d.identificar({ canal: "web", celular, userId, avisoVersion });
    if (!admin) {
      if (e.tope >= TOPE_ADMINISTRADOR) return { estado: "tope", mensaje: mensajeTopeGenerico(), cupo: cupoVisible({ restantes: 0, tope: 0, periodo: "total" }, false) };
      if (!e.con_plan && !e.tiene_celular && !celular) return { estado: "pedir_celular", motivo: "falta" };
      if (e.restantes <= 0) return { estado: "tope", mensaje: userId ? mensajeTope(e) : mensajeTopeGenerico(), cupo: cupoVisible(e, userId !== null) };
    }
  } catch (e) {
    if (!admin) throw e;
    d.registrar?.("[apriscol:asistente] identificar voz (administrador)", e instanceof Error ? e.message : String(e));
  }

  try {
    const texto = await d.transcribir(entrada.audio);
    return texto ? { estado: "ok", texto } : { estado: "error", mensaje: MENSAJE_AUDIO_VACIO };
  } catch (e) {
    d.registrar?.("[apriscol:asistente] la transcripción falló", e instanceof Error ? e.message : String(e));
    return { estado: "error", mensaje: MENSAJE_AUDIO_FALLO };
  }
}
