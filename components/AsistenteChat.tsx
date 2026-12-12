"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Headset, Mail, MessageCircle, Mic, Play, SendHorizontal, Trash2, X } from "lucide-react";
import { Boton } from "@/components/Boton";
import { Aviso } from "@/components/Aviso";
import { Campo, CLASE_INPUT } from "@/components/Campo";
import { AVISO_TEXTO, AVISO_VERSION } from "@/lib/asistente/aviso";
import {
  CORREO_SOPORTE,
  HORARIO_SOPORTE,
  MAX_HISTORIAL,
  MAX_PREGUNTA,
  SALUDO,
  chatVisibleEn,
  partirEnParrafos,
  textoRestantes,
  type CupoChat,
  type RespuestaChat,
  type RespuestaVoz,
  type TurnoChat,
  type VideoChat,
} from "@/lib/asistente/chat";
import { normalizarCelular } from "@/lib/asistente/crm";
import { useGrabadora } from "@/lib/asistente/useGrabadora";
import { duracionLegible } from "@/lib/asistente/voz";
import { mensajeAmigable } from "@/lib/mensaje-amigable";

type Burbuja = { id: string; rol: "usuario" | "asistente"; texto: string; tipo: "normal" | "aviso" | "persona"; audio?: boolean; video?: VideoChat };
type Fase = "cargando" | "celular" | "chat";

const CLAVE_CELULAR = "apriscol-asistente-celular";

function uuid(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/**
 * Chat del asistente de atención al cliente: un botón flotante y una ventana pequeña encima de él, que se ven en toda la app, en la pantalla de entrada y en las páginas
 * públicas (se monta una sola vez en el layout raíz). Habla con `/api/asistente`; nada de lo que ve aquí es historial ni datos de una cuenta: solo lo que
 * esta persona escribió en esta pestaña. Ver `docs/modulos/asistente-chat.md`.
 */
export function AsistenteChat({ disponible, conAudio = false }: { disponible: boolean; conAudio?: boolean }) {
  const ruta = usePathname();
  const [abierta, setAbierta] = useState(false);
  const [fase, setFase] = useState<Fase>("cargando");
  const [conSesion, setConSesion] = useState<boolean | null>(null);
  const [celular, setCelular] = useState<string | null>(null);
  const [borradorCelular, setBorradorCelular] = useState("");
  const [errorCelular, setErrorCelular] = useState("");
  const [burbujas, setBurbujas] = useState<Burbuja[]>([]);
  const [texto, setTexto] = useState("");
  const [esperando, setEsperando] = useState(false);
  const [cupo, setCupo] = useState<CupoChat | null>(null);
  const [agotado, setAgotado] = useState(false);
  const conversacion = useRef<string | null>(null);
  const pendiente = useRef<string | null>(null);
  const fin = useRef<HTMLDivElement>(null);
  const [transcribiendo, setTranscribiendo] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const grabadora = useGrabadora((audio) => void enviarAudio(audio));
  const cerrarRef = useRef(() => {});
  useEffect(() => {
    cerrarRef.current = cerrar;
  });

  // La ventana no bloquea la pantalla de atrás; Escape la cierra.
  useEffect(() => {
    if (!abierta) return;
    panel.current?.focus();
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrarRef.current();
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [abierta]);

  // Lo último que se dijo siempre queda a la vista (también cuando aparece «Escribiendo…» o se acaban las preguntas).
  useEffect(() => {
    if (abierta) fin.current?.scrollIntoView({ block: "end" });
  }, [abierta, fase, burbujas, esperando, transcribiendo]);

  if (!disponible || !chatVisibleEn(ruta)) return null;

  const agregar = (b: Omit<Burbuja, "id">) => setBurbujas((prev) => [...prev, { ...b, id: uuid() }]);

  function cerrar() {
    grabadora.cancelar();
    setAbierta(false);
  }

  async function enviarAudio(audio: Blob) {
    setTranscribiendo(true);
    try {
      const cuerpo = new FormData();
      cuerpo.append("audio", audio, "audio");
      if (celular) {
        cuerpo.append("celular", celular);
        cuerpo.append("avisoVersion", AVISO_VERSION);
      }
      const r = await fetch("/api/asistente/voz", { method: "POST", body: cuerpo });
      const d = (await r.json().catch(() => null)) as RespuestaVoz | null;
      if (!d) throw new Error("fetch failed");
      if (d.estado === "ok") {
        await enviar("preguntar", d.texto, celular, true);
      } else if (d.estado === "pedir_celular") {
        setErrorCelular(d.motivo === "invalido" ? "Ese celular no parece válido. Revísalo." : "");
        setFase("celular");
      } else {
        agregar({ rol: "asistente", texto: d.mensaje, tipo: "aviso" });
        if (d.estado === "tope") {
          setCupo(d.cupo);
          setAgotado(true);
        }
      }
    } catch (e) {
      agregar({ rol: "asistente", texto: mensajeAmigable(e instanceof Error ? e.message : "fetch failed"), tipo: "aviso" });
    } finally {
      setTranscribiendo(false);
    }
  }

  async function abrir() {
    setAbierta(true);
    let guardado: string | null = null;
    try {
      guardado = sessionStorage.getItem(CLAVE_CELULAR);
    } catch {
      /* sin almacenamiento: se pide de nuevo */
    }
    if (guardado) setCelular(guardado);
    // ¿Hay sesión abierta? Solo para saber si se pide el celular antes de la primera pregunta (el servidor lo comprueba otra vez en cada mensaje).
    let sesion = false;
    try {
      const r = await fetch("/api/asistente", { cache: "no-store" });
      sesion = r.ok && ((await r.json()) as { conSesion?: boolean }).conSesion === true;
    } catch {
      /* sin red: se decide con lo que haya */
    }
    // Si cambió la persona (entró o salió de su cuenta), la conversación empieza de cero.
    if (conSesion !== null && conSesion !== sesion) {
      setBurbujas([]);
      setCupo(null);
      setAgotado(false);
      conversacion.current = null;
    }
    setConSesion(sesion);
    setFase(sesion || guardado ? "chat" : "celular");
  }

  async function enviar(accion: "preguntar" | "persona", mensaje = "", celularDado: string | null = celular, deAudio = false) {
    if (esperando) return;
    conversacion.current ??= uuid();
    const historial: TurnoChat[] = burbujas
      .filter((b) => b.tipo === "normal")
      .slice(-MAX_HISTORIAL)
      .map((b) => ({ rol: b.rol, texto: b.texto }));
    if (accion === "preguntar") {
      agregar({ rol: "usuario", texto: mensaje, tipo: "normal", audio: deAudio });
      if (!deAudio) setTexto("");
    }
    setEsperando(true);
    try {
      const r = await fetch("/api/asistente", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          accion,
          ...(accion === "preguntar" ? { mensaje, historial } : {}),
          conversacion: conversacion.current,
          idPeticion: uuid(),
          ...(celularDado ? { celular: celularDado, avisoVersion: AVISO_VERSION } : {}),
        }),
      });
      const d = (await r.json().catch(() => null)) as RespuestaChat | { estado: "invalido" | "demasiadas"; mensaje: string } | null;
      if (!d) throw new Error("fetch failed");
      if (d.estado === "pedir_celular") {
        // Falta el celular (o no sirve): se quita la pregunta, se pide el número y se vuelve a mandar sola.
        pendiente.current = accion === "preguntar" ? mensaje : null;
        if (accion === "preguntar") setBurbujas((prev) => prev.slice(0, -1));
        setErrorCelular(d.motivo === "invalido" ? "Ese celular no parece válido. Revísalo." : "");
        setFase("celular");
      } else if (d.estado === "ok") {
        agregar({ rol: "asistente", texto: d.respuesta, tipo: "normal", video: d.video });
        if (d.persona) agregar({ rol: "asistente", texto: "", tipo: "persona" });
        setCupo(d.cupo);
      } else if (d.estado === "tope") {
        agregar({ rol: "asistente", texto: d.mensaje, tipo: "aviso" });
        setCupo(d.cupo);
        setAgotado(true);
      } else if (d.estado === "persona") {
        agregar({ rol: "asistente", texto: d.mensaje, tipo: "persona" });
      } else {
        agregar({ rol: "asistente", texto: d.mensaje, tipo: "aviso" });
      }
    } catch (e) {
      agregar({ rol: "asistente", texto: mensajeAmigable(e instanceof Error ? e.message : "fetch failed"), tipo: "aviso" });
    } finally {
      setEsperando(false);
    }
  }

  function guardarCelular(e: React.FormEvent) {
    e.preventDefault();
    const normalizado = normalizarCelular(borradorCelular);
    if (!normalizado) {
      setErrorCelular("Escribe un celular válido, por ejemplo 300 123 4567.");
      return;
    }
    setErrorCelular("");
    setCelular(normalizado);
    try {
      sessionStorage.setItem(CLAVE_CELULAR, normalizado);
    } catch {
      /* la sesión de esta pestaña no lo guarda: lo pedirá otra vez al recargar */
    }
    setFase("chat");
    const retomar = pendiente.current;
    pendiente.current = null;
    if (retomar) {
      // El estado del celular aún no se actualizó en esta pasada: se le pasa el número directamente.
      void enviar("preguntar", retomar, normalizado);
    }
  }

  function alEnviar(e?: React.FormEvent) {
    e?.preventDefault();
    const t = texto.trim();
    if (!t || esperando || transcribiendo || agotado) return;
    void enviar("preguntar", t);
  }

  const pie =
    fase === "chat" ? (
      <div className="space-y-2">
        {grabadora.grabando ? (
          <div className="flex items-center gap-2">
            <button type="button" onClick={grabadora.cancelar} aria-label="Descartar el audio" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-arena text-tinta active:scale-95">
              <Trash2 className="size-5" strokeWidth={1.9} />
            </button>
            <p role="status" className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-2xl border border-arena px-3 text-sm">
              <span className="anim-pulso size-2.5 shrink-0 rounded-full bg-musgo" aria-hidden="true" />
              Grabando {duracionLegible(grabadora.segundos)}
            </p>
            <button type="button" onClick={grabadora.enviar} aria-label="Enviar el audio" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-musgo text-sobre-musgo active:scale-95">
              <SendHorizontal className="size-5" strokeWidth={1.9} />
            </button>
          </div>
        ) : (
          <form onSubmit={alEnviar} className="flex items-end gap-2">
            <textarea
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  alEnviar();
                }
              }}
              rows={1}
              maxLength={MAX_PREGUNTA}
              disabled={agotado}
              aria-label="Tu pregunta"
              placeholder={agotado ? "Sin preguntas" : "Escribe aquí"}
              className={`${CLASE_INPUT} h-auto max-h-32 min-h-12 resize-none py-3 leading-snug [field-sizing:content]`}
            />
            {conAudio && grabadora.disponible && !texto.trim() ? (
              <button
                key="grabar"
                type="button"
                onClick={() => void grabadora.grabar()}
                disabled={esperando || transcribiendo || agotado}
                aria-label="Grabar un audio"
                className="grid size-12 shrink-0 place-items-center rounded-2xl bg-musgo text-sobre-musgo transition active:scale-95 disabled:pointer-events-none disabled:opacity-50"
              >
                <Mic className="size-5" strokeWidth={1.9} />
              </button>
            ) : (
              <button
                key="enviar"
                type="submit"
                disabled={!texto.trim() || esperando || transcribiendo || agotado}
                aria-label="Enviar"
                className="grid size-12 shrink-0 place-items-center rounded-2xl bg-musgo text-sobre-musgo transition active:scale-95 disabled:pointer-events-none disabled:opacity-50"
              >
                <SendHorizontal className="size-5" strokeWidth={1.9} />
              </button>
            )}
          </form>
        )}
        {grabadora.error ? (
          <p role="alert" className="text-[0.8125rem] leading-snug text-humo">
            {grabadora.error}
          </p>
        ) : null}
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <button
            type="button"
            onClick={() => void enviar("persona")}
            disabled={esperando || transcribiendo}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-1 text-sm font-semibold text-musgo disabled:opacity-50"
          >
            <Headset className="size-[1.125rem]" strokeWidth={1.75} aria-hidden="true" />
            Hablar con una persona
          </button>
          {cupo ? <span className="text-[0.8125rem] text-humo">{textoRestantes(cupo)}</span> : null}
        </div>
      </div>
    ) : undefined;

  return (
    <>
      <button
        type="button"
        onClick={() => (abierta ? cerrar() : void abrir())}
        aria-label={abierta ? "Cerrar el asistente" : "Hablar con el asistente"}
        aria-haspopup="dialog"
        aria-expanded={abierta}
        className="asistente-flotante fixed right-4 z-50 grid size-12 place-items-center rounded-full bg-musgo text-sobre-musgo shadow-lg ring-4 ring-lana transition active:scale-95 lg:right-6"
      >
        {abierta ? <X className="size-6" strokeWidth={1.9} /> : <MessageCircle className="size-6" strokeWidth={1.9} />}
      </button>

      {abierta ? (
        <div
          ref={panel}
          role="dialog"
          aria-label="Asistente de Apriscol"
          tabIndex={-1}
          className="asistente-ventana anim-sube fixed right-4 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-arena bg-papel shadow-2xl outline-none lg:right-6"
        >
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-arena py-1 pl-4 pr-1.5">
            <h2 className="min-w-0 font-display text-lg font-semibold">Asistente de Apriscol</h2>
            <button type="button" onClick={cerrar} aria-label="Cerrar" className="grid size-11 shrink-0 place-items-center rounded-full text-humo hover:bg-arena">
              <X className="size-5" strokeWidth={1.75} />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
        {fase === "cargando" ? (
          <p role="status" className="py-10 text-center text-sm text-humo">
            Un momento…
          </p>
        ) : fase === "celular" ? (
          <form onSubmit={guardarCelular} className="space-y-4 pb-2">
            <p className="text-[0.9375rem] leading-snug">Para poder atenderte necesito tu número de celular. Con él quedas registrado para seguir la conversación con el equipo si hace falta.</p>
            <Campo etiqueta="Tu celular" error={errorCelular}>
              {(id) => (
                <input
                  id={id}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={borradorCelular}
                  onChange={(e) => setBorradorCelular(e.target.value)}
                  placeholder="300 123 4567"
                  maxLength={40}
                  className={CLASE_INPUT}
                />
              )}
            </Campo>
            <p className="text-[0.8125rem] leading-snug text-humo [overflow-wrap:anywhere]">
              {AVISO_TEXTO}{" "}
              <Link href="/privacidad" className="font-semibold text-musgo underline" target="_blank" rel="noopener">
                Política de privacidad
              </Link>
            </p>
            <Boton type="submit">Continuar</Boton>
            <p className="text-center text-[0.8125rem] text-humo">
              Si prefieres no darlo, escríbele al equipo a{" "}
              <a href={`mailto:${CORREO_SOPORTE}`} className="font-semibold text-musgo underline [overflow-wrap:anywhere]">
                {CORREO_SOPORTE}
              </a>{" "}
              ({HORARIO_SOPORTE}).
            </p>
          </form>
        ) : (
          <div className="flex flex-col gap-3" aria-live="polite">
            <Mensaje rol="asistente" texto={SALUDO} />
            {burbujas.map((b) =>
              b.tipo === "persona" ? (
                <TarjetaPersona key={b.id} texto={b.texto} />
              ) : b.tipo === "aviso" ? (
                <Aviso key={b.id} tipo="atencion">
                  {b.texto}
                </Aviso>
              ) : (
                <Fragment key={b.id}>
                  <Mensaje rol={b.rol} texto={b.texto} audio={b.audio} />
                  {b.video ? <BotonVideo video={b.video} /> : null}
                </Fragment>
              ),
            )}
            {transcribiendo ? (
              <div className="self-end rounded-2xl rounded-br-md bg-arena px-4 py-3 text-sm text-humo" role="status">
                <span className="anim-pulso">Escuchando tu audio…</span>
              </div>
            ) : null}
            {esperando ? (
              <div className="self-start rounded-2xl rounded-bl-md bg-lana px-4 py-3 text-sm text-humo" role="status">
                <span className="anim-pulso">Escribiendo…</span>
              </div>
            ) : null}
            <div ref={fin} />
          </div>
        )}
          </div>
          {pie ? <div className="shrink-0 border-t border-arena px-3 pb-1 pt-3">{pie}</div> : null}
        </div>
      ) : null}
    </>
  );
}

function Mensaje({ rol, texto, audio }: { rol: "usuario" | "asistente"; texto: string; audio?: boolean }) {
  const mio = rol === "usuario";
  return (
    <div
      className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[0.9375rem] leading-snug [overflow-wrap:anywhere] ${
        mio ? "self-end rounded-br-md bg-musgo text-sobre-musgo" : "self-start rounded-bl-md bg-lana text-tinta"
      }`}
    >
      {audio ? (
        <span className="mb-0.5 flex items-center gap-1 text-[0.75rem] opacity-80">
          <Mic className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
          Tu audio
        </span>
      ) : null}
      {mio ? texto : partirEnParrafos(texto)}
    </div>
  );
}

/** El tutorial que acompaña una respuesta: un botón con su título (la dirección no se escribe) que abre YouTube en otra pestaña. */
function BotonVideo({ video }: { video: VideoChat }) {
  return (
    <a
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-11 max-w-[85%] items-center gap-2.5 self-start rounded-2xl border border-arena bg-papel py-2 pl-2 pr-3.5 text-sm leading-snug text-tinta active:scale-[0.98]"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-musgo text-sobre-musgo">
        <Play className="size-4" strokeWidth={2} aria-hidden="true" />
      </span>
      <span className="min-w-0 [overflow-wrap:anywhere]">
        <span className="block font-semibold text-musgo">Ver el video</span>
        {video.titulo}
      </span>
    </a>
  );
}

/** Cómo hablar con una persona: por correo y en horario de oficina (el equipo no atiende por este chat). */
function TarjetaPersona({ texto }: { texto: string }) {
  return (
    <div className="space-y-2 rounded-2xl border border-arena bg-papel p-3.5">
      {texto ? <p className="text-[0.9375rem] leading-snug [overflow-wrap:anywhere]">{texto}</p> : <p className="text-[0.9375rem] leading-snug">Para este caso lo mejor es hablar con el equipo.</p>}
      <a
        href={`mailto:${CORREO_SOPORTE}`}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-arena px-3.5 text-sm font-semibold text-tinta [overflow-wrap:anywhere]"
      >
        <Mail className="size-[1.125rem] shrink-0" strokeWidth={1.75} aria-hidden="true" />
        {CORREO_SOPORTE}
      </a>
      <p className="text-[0.8125rem] text-humo">Atienden {HORARIO_SOPORTE}</p>
    </div>
  );
}
