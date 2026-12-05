"use client";

import { useCallback, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bot, MessageCircleQuestion } from "lucide-react";
import { Boton } from "@/components/Boton";
import { Campo, CLASE_INPUT } from "@/components/Campo";
import { Insignia } from "@/components/Insignia";
import { ListaEscalable } from "@/components/ListaEscalable";
import { Sheet } from "@/components/Sheet";
import { FilaTarjetas, TarjetaOpcion } from "@/components/TarjetaOpcion";
import { useToast } from "@/components/Toast";
import { agregarNota, cambiarEstado, cargarMensajes, vincularCuenta } from "@/app/(admin)/admin/asistente/actions";
import { ESTADO_CONTACTO, ESTADOS_CONTACTO, ETIQUETA_CANAL, ETIQUETA_RESULTADO, type EstadoContacto, type MensajeBot } from "@/lib/asistente/crm";
import { fechaHoraBogota } from "@/lib/fechas";

/** El estado de seguimiento del contacto como tarjetas: tocar una lo cambia en el acto. */
export function CambiarEstadoContacto({ id, estado }: { id: string; estado: EstadoContacto }) {
  const [actual, setActual] = useState(estado);
  const [pendiente, iniciar] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const elegir = (e: EstadoContacto) => {
    if (e === actual || pendiente) return;
    const previo = actual;
    setActual(e);
    iniciar(async () => {
      const r = await cambiarEstado(id, e);
      if (r.ok) {
        toast.exito(`Estado: ${ESTADO_CONTACTO[e].titulo}`);
        router.refresh();
      } else {
        setActual(previo);
        toast.error(r.error);
      }
    });
  };
  return (
    <FilaTarjetas etiqueta="Estado del contacto">
      {ESTADOS_CONTACTO.map((e) => (
        <TarjetaOpcion key={e} rol="radio" escena={ESTADO_CONTACTO[e].escena} titulo={ESTADO_CONTACTO[e].titulo} detalle={ESTADO_CONTACTO[e].detalle} activo={actual === e} onClick={() => elegir(e)} deshabilitada={pendiente} />
      ))}
    </FilaTarjetas>
  );
}

/** Escribir una nota nueva. Las notas guardadas las dibuja la página. */
export function NuevaNotaContacto({ id }: { id: string }) {
  const [texto, setTexto] = useState("");
  const [error, setError] = useState<string>();
  const [pendiente, iniciar] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const enviar = (ev: React.FormEvent) => {
    ev.preventDefault();
    setError(undefined);
    iniciar(async () => {
      const r = await agregarNota(id, texto);
      if (r.ok) {
        setTexto("");
        toast.exito("Nota guardada");
        router.refresh();
      } else setError(r.error);
    });
  };
  return (
    <form onSubmit={enviar} className="space-y-2.5">
      <Campo etiqueta="Nota nueva" error={error} ayuda="Solo la ves tú. Por ejemplo: «Le escribí al correo el 5 de diciembre».">
        {(cid) => <textarea id={cid} value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={2000} rows={3} className={`${CLASE_INPUT} min-h-24 py-3`} />}
      </Campo>
      <Boton type="submit" pendiente={pendiente} cargando="Guardando…" disabled={!texto.trim()}>
        Guardar nota
      </Boton>
    </form>
  );
}

/** Vincular el contacto a una cuenta por su correo, cambiarla o quitarla (si el contacto tiene celular). Se confirma en una hoja inferior. */
export function VincularCuentaContacto({ id, vinculada, puedeQuitar }: { id: string; vinculada: boolean; puedeQuitar: boolean }) {
  const [abierta, setAbierta] = useState(false);
  const [correo, setCorreo] = useState("");
  const [error, setError] = useState<string>();
  const [pendiente, iniciar] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const guardar = (valor: string) => {
    setError(undefined);
    iniciar(async () => {
      const r = await vincularCuenta(id, valor);
      if (r.ok) {
        setAbierta(false);
        setCorreo("");
        toast.exito(valor ? "Cuenta vinculada" : "Cuenta desvinculada");
        router.refresh();
      } else setError(r.error);
    });
  };
  return (
    <>
      <Boton type="button" variante="secundario" onClick={() => setAbierta(true)}>
        {vinculada ? "Cambiar la cuenta" : "Vincular a una cuenta"}
      </Boton>
      <Sheet
        abierta={abierta}
        onCerrar={() => setAbierta(false)}
        titulo={vinculada ? "Cambiar la cuenta" : "Vincular a una cuenta"}
        pie={
          <div className="space-y-2">
            <Boton type="submit" form="form-vincular" pendiente={pendiente} cargando="Guardando…" disabled={!correo.trim()}>
              Vincular
            </Boton>
            {vinculada && puedeQuitar ? (
              <Boton type="button" variante="fantasma" onClick={() => guardar("")} disabled={pendiente}>
                Quitar el vínculo
              </Boton>
            ) : null}
          </div>
        }
      >
        <form
          id="form-vincular"
          onSubmit={(ev) => {
            ev.preventDefault();
            guardar(correo);
          }}
          className="space-y-3"
        >
          <p className="text-[0.9375rem] text-humo">Escribe el correo con el que la persona entra a Apriscol. Con plan al día, el asistente le da 15 preguntas al día y no le vuelve a pedir datos. El asistente no cambia un vínculo hecho a mano.</p>
          <Campo etiqueta="Correo de la cuenta" error={error}>
            {(cid) => <input id={cid} type="email" inputMode="email" autoComplete="off" value={correo} onChange={(e) => setCorreo(e.target.value)} maxLength={200} className={CLASE_INPUT} />}
          </Campo>
        </form>
      </Sheet>
    </>
  );
}

/** Las preguntas y respuestas del contacto, de la más reciente a la más antigua, con la marca donde empezó cada conversación. */
export function ConversacionContacto({ id, cargarMensajes: cargarTramo = cargarMensajes }: { id: string; /** Solo para pruebas con datos de mentira. */ cargarMensajes?: typeof cargarMensajes }) {
  const cargar = useCallback((desde: number, cantidad: number) => cargarTramo(id, desde, cantidad), [cargarTramo, id]);
  return (
    <ListaEscalable<MensajeBot>
      cargar={cargar}
      clave={(m) => m.id}
      vacio={<p className="text-sm text-humo">Todavía no ha hecho ninguna pregunta.</p>}
      fila={(m) => <TurnoConversacion m={m} />}
    />
  );
}

function TurnoConversacion({ m }: { m: MensajeBot }) {
  const tono = m.resultado === "respondida" ? "ok" : m.resultado === "pendiente" ? "neutro" : m.resultado === "sin_cupo" ? "aviso" : "alerta";
  return (
    <div className="min-w-0 space-y-2">
      <div className="min-w-0 space-y-2 rounded-2xl bg-papel p-3.5 ring-1 ring-arena">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-humo">{fechaHoraBogota(m.created_at)}</p>
          <Insignia tono={tono}>{ETIQUETA_RESULTADO[m.resultado] ?? m.resultado}</Insignia>
        </div>
        <div className="flex min-w-0 items-start gap-2">
          <MessageCircleQuestion className="mt-0.5 size-4 shrink-0 text-ocre" strokeWidth={1.75} aria-hidden="true" />
          <p className="min-w-0 whitespace-pre-line font-semibold [overflow-wrap:anywhere]">{m.pregunta}</p>
        </div>
        {m.respuesta ? (
          <div className="flex min-w-0 items-start gap-2 rounded-xl bg-arena/50 p-2.5">
            <Bot className="mt-0.5 size-4 shrink-0 text-musgo" strokeWidth={1.75} aria-hidden="true" />
            <p className="min-w-0 whitespace-pre-line text-[0.9375rem] [overflow-wrap:anywhere]">{m.respuesta}</p>
          </div>
        ) : null}
        {m.error ? <p className="text-xs text-rojo [overflow-wrap:anywhere]">{m.error}</p> : null}
      </div>
      {m.inicio_conversacion ? (
        <p className="flex items-center gap-2 text-xs font-semibold text-humo before:h-px before:flex-1 before:bg-arena after:h-px after:flex-1 after:bg-arena">
          Empezó la conversación · {ETIQUETA_CANAL[m.canal] ?? m.canal}
        </p>
      ) : null}
    </div>
  );
}
