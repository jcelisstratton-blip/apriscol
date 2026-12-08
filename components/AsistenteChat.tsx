"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Headset, Mail, MessageCircle, Mic, SendHorizontal, Square } from "lucide-react";
import { Sheet } from "@/components/Sheet";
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
  type TurnoChat,
} from "@/lib/asistente/chat";
import { normalizarCelular } from "@/lib/asistente/crm";
import { useDictado } from "@/lib/asistente/useDictado";
import { mensajeAmigable } from "@/lib/mensaje-amigable";

type Burbuja = { id: string; rol: "usuario" | "asistente"; texto: string; tipo: "normal" | "aviso" | "persona" };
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
 * Chat del asistente de atención al cliente: un botón flotante y una hoja (`Sheet`) que se ven en toda la app, en la pantalla de entrada y en las páginas
 * públicas (se monta una sola vez en el layout raíz). Habla con `/api/asistente`; nada de lo que ve aquí es historial ni datos de una cuenta: solo lo que
 * esta persona escribió en esta pestaña. Ver `docs/modulos/asistente-chat.md`.
 */
export function AsistenteChat({ disponible }: { disponible: boolean }) {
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
  const dictado = useDictado(MAX_PREGUNTA, setTexto);

  // Lo último que se dijo siempre queda a la vista (también cuando aparece «Escribiendo…» o se acaban las preguntas).
  useEffect(() => {
    if (abierta) fin.current?.scrollIntoView({ block: "end" });
  }, [abierta, fase, burbujas, esperando]);

  if (!disponible || !chatVisibleEn(ruta)) return null;

  const agregar = (b: Omit<Burbuja, "id">) => setBurbujas((prev) => [...prev, { ...b, id: uuid() }]);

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

  async function enviar(accion: "preguntar" | "persona", mensaje = "", celularDado: string | null = celular) {
    if (esperando) return;
    dictado.cancelar();
    conversacion.current ??= uuid();
    const historial: TurnoChat[] = burbujas
      .filter((b) => b.tipo === "normal")
      .slice(-MAX_HISTORIAL)
      .map((b) => ({ rol: b.rol, texto: b.texto }));
    if (accion === "preguntar") {
      agregar({ rol: "usuario", texto: mensaje, tipo: "normal" });
      setTexto("");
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
        agregar({ rol: "asistente", texto: d.respuesta, tipo: "normal" });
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
    if (!t || esperando || agotado) return;
    void enviar("preguntar", t);
  }

  const pie =
    fase === "chat" ? (
      <div className="space-y-2">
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
            readOnly={dictado.escuchando}
            aria-label="Tu pregunta"
            placeholder={agotado ? "Ya no te quedan preguntas" : dictado.escuchando ? "Te escucho…" : dictado.disponible ? "Escribe o habla" : "Escribe tu pregunta"}
            className={`${CLASE_INPUT} h-auto max-h-32 min-h-12 resize-none py-3 leading-snug [field-sizing:content]`}
          />
          {dictado.disponible ? (
            <button
              type="button"
              onClick={() => (dictado.escuchando ? dictado.terminar() : dictado.escuchar(texto))}
              disabled={agotado || (esperando && !dictado.escuchando)}
              aria-label={dictado.escuchando ? "Dejar de escuchar" : "Hablar tu pregunta"}
              aria-pressed={dictado.escuchando}
              className={`grid size-12 shrink-0 place-items-center rounded-2xl transition active:scale-95 disabled:pointer-events-none disabled:opacity-50 ${
                dictado.escuchando ? "bg-musgo text-sobre-musgo" : "bg-arena text-tinta"
              }`}
            >
              {dictado.escuchando ? <Square className="anim-pulso size-5" strokeWidth={1.9} /> : <Mic className="size-5" strokeWidth={1.9} />}
            </button>
          ) : null}
          <button
            type="submit"
            disabled={!texto.trim() || esperando || agotado}
            aria-label="Enviar"
            className="grid size-12 shrink-0 place-items-center rounded-2xl bg-musgo text-sobre-musgo transition active:scale-95 disabled:pointer-events-none disabled:opacity-50"
          >
            <SendHorizontal className="size-5" strokeWidth={1.9} />
          </button>
        </form>
        {dictado.escuchando ? (
          <p role="status" className="text-[0.8125rem] leading-snug text-humo">
            Habla y revisa el texto antes de enviarlo. Tu navegador convierte la voz; Apriscol no recibe el audio.
          </p>
        ) : dictado.error ? (
          <p role="alert" className="text-[0.8125rem] leading-snug text-humo">
            {dictado.error}
          </p>
        ) : null}
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <button
            type="button"
            onClick={() => void enviar("persona")}
            disabled={esperando}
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
        onClick={() => void abrir()}
        aria-label="Hablar con el asistente"
        aria-haspopup="dialog"
        className="asistente-flotante fixed right-4 z-40 grid size-12 place-items-center rounded-full bg-musgo text-sobre-musgo shadow-lg ring-4 ring-lana transition active:scale-95 lg:right-6"
      >
        <MessageCircle className="size-6" strokeWidth={1.9} />
      </button>

      <Sheet abierta={abierta} onCerrar={() => {
        dictado.cancelar();
        setAbierta(false);
      }} titulo="Asistente de Apriscol" pie={pie}>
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
          <div className="flex min-h-[42dvh] flex-col gap-3 pb-1" aria-live="polite">
            <Mensaje rol="asistente" texto={SALUDO} />
            {burbujas.map((b) =>
              b.tipo === "persona" ? (
                <TarjetaPersona key={b.id} texto={b.texto} />
              ) : b.tipo === "aviso" ? (
                <Aviso key={b.id} tipo="atencion">
                  {b.texto}
                </Aviso>
              ) : (
                <Mensaje key={b.id} rol={b.rol} texto={b.texto} />
              ),
            )}
            {esperando ? (
              <div className="self-start rounded-2xl rounded-bl-md bg-lana px-4 py-3 text-sm text-humo" role="status">
                <span className="anim-pulso">Escribiendo…</span>
              </div>
            ) : null}
            <div ref={fin} />
          </div>
        )}
      </Sheet>
    </>
  );
}

function Mensaje({ rol, texto }: { rol: "usuario" | "asistente"; texto: string }) {
  const mio = rol === "usuario";
  return (
    <div
      className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[0.9375rem] leading-snug [overflow-wrap:anywhere] ${
        mio ? "self-end rounded-br-md bg-musgo text-sobre-musgo" : "self-start rounded-bl-md bg-lana text-tinta"
      }`}
    >
      {mio ? texto : partirEnParrafos(texto)}
    </div>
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
