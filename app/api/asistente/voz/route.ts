import { atenderVoz } from "@/lib/asistente/atender-voz";
import { MENSAJE_DEMASIADAS, MENSAJE_NO_DISPONIBLE, type RespuestaVoz } from "@/lib/asistente/chat";
import { normalizarCelular } from "@/lib/asistente/crm";
import { crearLimiteCelulares, crearLimiteMensajes, ipDe, origenPermitido } from "@/lib/asistente/limite";
import { identificar } from "@/lib/asistente/servidor";
import { esAdministrador, usuarioDeLaSesion } from "@/lib/asistente/sesion";
import { transcriptorDesdeEntorno } from "@/lib/asistente/transcribir";
import { MAX_AUDIOS_IP_HORA, MAX_BYTES_AUDIO, MENSAJE_AUDIO_INVALIDO, extensionDeAudio } from "@/lib/asistente/voz";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const limiteAudios = crearLimiteMensajes(MAX_AUDIOS_IP_HORA);
const limiteCelulares = crearLimiteCelulares();

const responder = (cuerpo: RespuestaVoz, estado = 200, extra?: Record<string, string>) => Response.json(cuerpo, { status: estado, headers: { "Cache-Control": "no-store", ...extra } });

/** Un audio del chat de la web: devuelve su texto (ver `docs/modulos/asistente-chat.md`). El audio no se guarda. */
export async function POST(req: Request) {
  if (!origenPermitido(req.headers)) return new Response(null, { status: 403 });
  // Margen para los demás campos del formulario.
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES_AUDIO + 4096) return responder({ estado: "invalido", mensaje: MENSAJE_AUDIO_INVALIDO }, 413);

  const transcribir = transcriptorDesdeEntorno();
  if (!transcribir) return responder({ estado: "no_disponible", mensaje: MENSAJE_NO_DISPONIBLE }, 503);

  const ip = ipDe(req.headers);
  if (!limiteAudios.permitir(ip)) return responder({ estado: "demasiadas", mensaje: MENSAJE_DEMASIADAS }, 429, { "Retry-After": "600" });

  const form = await req.formData().catch(() => null);
  const audio = form?.get("audio");
  if (!(audio instanceof Blob) || audio.size === 0 || audio.size > MAX_BYTES_AUDIO || !extensionDeAudio(audio.type)) return responder({ estado: "invalido", mensaje: MENSAJE_AUDIO_INVALIDO }, 400);
  const campo = (n: string, max: number) => {
    const v = form?.get(n);
    return typeof v === "string" && v.length <= max ? v : undefined;
  };
  const celularDado = campo("celular", 40);

  try {
    const userId = await usuarioDeLaSesion();
    const celular = normalizarCelular(celularDado);
    if (!userId && celular && !limiteCelulares.permitir(ip, celular)) return responder({ estado: "demasiadas", mensaje: MENSAJE_DEMASIADAS }, 429, { "Retry-After": "900" });
    return responder(
      await atenderVoz({ audio, celular: celularDado, avisoVersion: campo("avisoVersion", 60) }, userId, {
        identificar,
        esAdministrador,
        transcribir,
        registrar: (marca, detalle) => console.error(marca, detalle.slice(0, 200)),
      }),
    );
  } catch (e) {
    console.error("[apriscol:asistente] error de voz:", (e instanceof Error ? e.message : String(e)).slice(0, 200));
    return responder({ estado: "error", mensaje: MENSAJE_NO_DISPONIBLE }, 500);
  }
}
