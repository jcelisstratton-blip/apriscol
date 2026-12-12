"use client";

import { useState, useTransition } from "react";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { Campo, CLASE_INPUT } from "@/components/Campo";
import { Selector } from "@/components/Selector";
import { useToast } from "@/components/Toast";
import { ElegirSoporte } from "@/components/ElegirSoporte";
import { PagoTransferencia } from "@/components/PagoTransferencia";
import { pedirConsecutivos, prepararSoporteConsecutivos } from "@/app/(app)/mas/consecutivos/actions";
import { BUCKET_SOPORTES_CONSECUTIVOS } from "@/lib/afiliacion";
import { leerNumero } from "@/lib/numeros";
import { NOTA_SOPORTE_CONSECUTIVOS, nombreFormulario, parrafos } from "@/lib/formularios";
import { dinero } from "@/lib/moneda";
import type { CuentaPagoFedeanco, FormularioConsecutivo } from "@/lib/tipos";

/** Pedir consecutivos: el formulario (cualquiera de los de FEDEANCO) y cuántos. Se envía con `onSubmit` para no borrar lo escrito si hay un error. */
export function FormConsecutivos({ formularios, cuenta }: { formularios: FormularioConsecutivo[]; cuenta: Pick<CuentaPagoFedeanco, "banco" | "tipo_cuenta" | "numero_cuenta" | "titular"> | null }) {
  const [codigo, setCodigo] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [soporte, setSoporte] = useState("");
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState<string>();
  const [pendiente, iniciar] = useTransition();
  const toast = useToast();
  const elegido = formularios.find((f) => f.codigo === codigo);
  const n = leerNumero(cantidad);
  const total = elegido?.valor && n !== null && Number.isInteger(n) && n > 0 && n <= 200 ? elegido.valor * n : null;
  const condiciones = parrafos(elegido?.observaciones);
  const ayuda = elegido
    ? [
        elegido.valor ? `Valor unitario: ${dinero(elegido.valor)}.` : null,
        `Tienes ${elegido.disponibles} disponible${elegido.disponibles === 1 ? "" : "s"}.`,
      ]
        .filter(Boolean)
        .join(" ")
    : undefined;

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        setError(undefined);
        iniciar(async () => {
          const r = await pedirConsecutivos(codigo, cantidad, soporte);
          if (!r.ok) return setError(r.error);
          setCodigo("");
          setCantidad("");
          setSoporte("");
          toast.exito("Pediste los consecutivos");
        });
      }}
    >
      <Campo etiqueta="Formulario" ayuda={ayuda}>
        {(id) => (
          <Selector
            id={id}
            valor={codigo}
            onCambio={(v) => setCodigo(String(v))}
            titulo="Formulario"
            placeholder="Elige el formulario"
            opciones={formularios.map((f) => ({ valor: f.codigo, codigo: f.codigo, etiqueta: nombreFormulario(f.descripcion) }))}
          />
        )}
      </Campo>
      {condiciones.length > 0 ? (
        // La `key` cierra el texto y lo vuelve al principio al cambiar de formulario.
        <details key={elegido!.codigo} className="rounded-2xl bg-papel ring-1 ring-arena">
          <summary className="flex min-h-12 cursor-pointer items-center px-4 text-[0.9375rem] font-semibold text-musgo">Condiciones del formulario</summary>
          <div tabIndex={0} className="max-h-72 space-y-2.5 overflow-y-auto border-t border-arena px-4 py-3 text-[0.9375rem] leading-relaxed [overflow-wrap:anywhere]">
            {condiciones.map((p, i) => (
              <p key={i} className={p === p.toUpperCase() ? "font-semibold" : undefined}>
                {p}
              </p>
            ))}
          </div>
        </details>
      ) : null}
      {elegido?.pendiente ? <Aviso tipo="info">Ya pediste {elegido.pendiente} de este formulario; espera a que FEDEANCO los apruebe.</Aviso> : null}
      <Campo etiqueta="Cantidad" ayuda="De 1 a 200.">
        {(id) => <input id={id} inputMode="numeric" value={cantidad} onChange={(e) => setCantidad(e.target.value)} className={CLASE_INPUT} />}
      </Campo>
      {total ? (
        <div role="status" className="rounded-2xl bg-musgo/10 px-4 py-3">
          <p className="text-sm font-semibold text-musgo-osc">Valor a pagar</p>
          <p className="font-display text-3xl font-semibold tracking-tight text-musgo-osc">{dinero(total)}</p>
          <p className="text-sm text-humo">
            {n} × {dinero(elegido!.valor)} del formulario {elegido!.codigo}
          </p>
        </div>
      ) : null}
      {total ? <PagoTransferencia titulo="Dónde pagar" monto={null} cuenta={cuenta} referencia={`Consecutivos ${elegido!.codigo}`} /> : null}
      <div className="space-y-2">
        <span className="block text-sm font-semibold">Documento soporte</span>
        <p className="text-[0.9375rem] leading-relaxed text-humo">Debes adjuntar el documento soporte de tu solicitud (el comprobante del pago por este valor). Sin él no se puede enviar.</p>
        <Aviso tipo="info">{NOTA_SOPORTE_CONSECUTIVOS}</Aviso>
        <ElegirSoporte bucket={BUCKET_SOPORTES_CONSECUTIVOS} preparar={prepararSoporteConsecutivos} ruta={soporte} onRuta={setSoporte} onSubiendo={setSubiendo} rotulo="Adjuntar documento soporte" deshabilitado={pendiente} />
      </div>
      {error ? <Aviso tipo="error">{error}</Aviso> : null}
      <Boton type="submit" variante="primario" pendiente={pendiente} cargando="Enviando…" disabled={Boolean(elegido?.pendiente) || !soporte || subiendo}>
        Solicitar consecutivos
      </Boton>
    </form>
  );
}
