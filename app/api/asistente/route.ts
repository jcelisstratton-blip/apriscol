import { crearClienteServidor } from "@/lib/supabase/server";
import { atender, type Dependencias } from "@/lib/asistente/atender";
import { EntradaChat, MENSAJE_DEMASIADAS, MENSAJE_NO_DISPONIBLE, type RespuestaChat } from "@/lib/asistente/chat";
import { normalizarCelular } from "@/lib/asistente/crm";
import { proveedorDesdeEntorno } from "@/lib/asistente/ia";
import { crearLimiteCelulares, crearLimiteMensajes, ipDe, origenPermitido } from "@/lib/asistente/limite";
import { guardarRespuesta, identificar, pasarAPersona, reservarPregunta } from "@/lib/asistente/servidor";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const MAX_BYTES = 16 * 1024;
const limiteMensajes = crearLimiteMensajes();
const limiteCelulares = crearLimiteCelulares();

const sinGuardar = { "Cache-Control": "no-store" };
const responder = (cuerpo: RespuestaChat | { estado: "invalido" | "demasiadas"; mensaje: string }, estado = 200, extra?: Record<string, string>) =>
  Response.json(cuerpo, { status: estado, headers: { ...sinGuardar, ...extra } });

/** La persona de la sesión, VERIFICADA con Supabase (`getUser` consulta al servidor de autenticación; no se confía en la cookie sin comprobar). Nunca sale del navegador. */
async function usuarioDeLaSesion(): Promise<string | null> {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

/** ¿Esta persona (de la sesión verificada) es administradora de la plataforma? Se pregunta con su propia sesión: la política de `plataforma_admins` solo deja ver su fila al superadmin. */
async function esAdministrador(userId: string): Promise<boolean> {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.from("plataforma_admins").select("user_id").eq("user_id", userId).maybeSingle();
  return Boolean(data);
}

/** ¿Tiene sesión abierta? Solo eso: el chat decide si pide el celular antes de la primera pregunta. No toca el CRM. */
export async function GET(req: Request) {
  if (!origenPermitido(req.headers)) return new Response(null, { status: 403 });
  return Response.json({ conSesion: (await usuarioDeLaSesion()) !== null }, { headers: sinGuardar });
}

/**
 * Un mensaje del chat de la web (ver `docs/modulos/asistente-chat.md`). El `userId` sale de la sesión verificada aquí, nunca de lo que mande el navegador; las funciones
 * `bot_*` corren con la llave secreta (solo servidor). Quien se identifica solo con el celular recibe únicamente la respuesta a su pregunta: ni historial ni datos de una cuenta.
 */
export async function POST(req: Request) {
  if (!origenPermitido(req.headers)) return new Response(null, { status: 403 });
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES) return responder({ estado: "invalido", mensaje: "El mensaje es demasiado largo." }, 413);

  const ia = proveedorDesdeEntorno();
  if (!ia) return responder({ estado: "no_disponible", mensaje: MENSAJE_NO_DISPONIBLE }, 503);

  const ip = ipDe(req.headers);
  if (!limiteMensajes.permitir(ip)) return responder({ estado: "demasiadas", mensaje: MENSAJE_DEMASIADAS }, 429, { "Retry-After": "300" });

  const crudo = await req.text();
  if (crudo.length > MAX_BYTES) return responder({ estado: "invalido", mensaje: "El mensaje es demasiado largo." }, 413);
  let json: unknown = null;
  try {
    json = JSON.parse(crudo);
  } catch {
    /* queda null y se rechaza abajo */
  }
  const entrada = EntradaChat.safeParse(json);
  if (!entrada.success) return responder({ estado: "invalido", mensaje: "No entendí tu mensaje. Escríbelo de nuevo, en pocas palabras." }, 400);

  try {
    const userId = await usuarioDeLaSesion();
    // Quien prueba celulares al azar para ganar preguntas gratis: tope de celulares distintos por IP (con sesión no aplica, el contacto es la cuenta).
    const celular = normalizarCelular(entrada.data.celular);
    if (!userId && celular && !limiteCelulares.permitir(ip, celular)) return responder({ estado: "demasiadas", mensaje: MENSAJE_DEMASIADAS }, 429, { "Retry-After": "900" });

    const dependencias: Dependencias = {
      identificar,
      reservarPregunta,
      guardarRespuesta,
      pasarAPersona,
      esAdministrador,
      ia,
      // Sin el contenido de la conversación: solo la marca y el motivo técnico.
      registrar: (marca, detalle) => console.error(marca, detalle.slice(0, 200)),
    };
    return responder(await atender(entrada.data, userId, dependencias));
  } catch (e) {
    console.error("[apriscol:asistente] error:", (e instanceof Error ? e.message : String(e)).slice(0, 200));
    return responder({ estado: "error", mensaje: MENSAJE_NO_DISPONIBLE }, 500);
  }
}
