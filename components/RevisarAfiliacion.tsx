"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, X } from "lucide-react";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { Campo, CLASE_INPUT } from "@/components/Campo";
import { Sheet } from "@/components/Sheet";
import { useToast } from "@/components/Toast";
import { aprobarAfiliacion, enlaceComprobante, rechazarAfiliacion } from "@/app/(admin)/admin/afiliaciones/actions";
import { MONTO_AFILIACION } from "@/lib/afiliacion";
import { usd } from "@/lib/planes";

/**
 * Superadmin: revisar el comprobante de una afiliación a FEDEANCO y aprobarla con un clic (activa Hacienda con la tarifa de afiliado) o rechazarla con un
 * motivo. El comprobante se abre con un enlace temporal; lo recibido en pesos y la referencia son opcionales y quedan en el registro de pagos.
 */
export function RevisarAfiliacion({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  const [hoja, setHoja] = useState<"aprobar" | "rechazar" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [monto, setMonto] = useState("");
  const [referencia, setReferencia] = useState("");
  const [motivo, setMotivo] = useState("");
  const [abriendo, iniciarAbrir] = useTransition();
  const [aplicando, iniciarAplicar] = useTransition();

  const ver = () =>
    iniciarAbrir(async () => {
      setError(null);
      const r = await enlaceComprobante(id);
      if (r.ok) window.open(r.url, "_blank", "noopener,noreferrer");
      else setError(r.error);
    });

  const aplicar = () =>
    iniciarAplicar(async () => {
      setError(null);
      const r = hoja === "aprobar" ? await aprobarAfiliacion(id, monto, referencia) : await rechazarAfiliacion(id, motivo);
      if (!r.ok) return setError(r.error);
      toast.exito(r.detalle);
      setHoja(null);
      router.refresh();
    });

  return (
    <div className="space-y-2">
      <Boton type="button" variante="secundario" onClick={ver} pendiente={abriendo} cargando="Abriendo…">
        <ExternalLink className="size-4" strokeWidth={2} aria-hidden="true" /> Ver comprobante
      </Boton>
      <Boton type="button" onClick={() => { setError(null); setHoja("aprobar"); }}>
        <Check className="size-4" strokeWidth={2.4} aria-hidden="true" /> Aprobar y activar Hacienda
      </Boton>
      <Boton type="button" variante="fantasma" onClick={() => { setError(null); setHoja("rechazar"); }}>
        <X className="size-4" strokeWidth={2.2} aria-hidden="true" /> Rechazar comprobante
      </Boton>
      {error && !hoja ? <Aviso tipo="error">{error}</Aviso> : null}
      <Sheet
        abierta={hoja !== null}
        onCerrar={() => (aplicando ? undefined : setHoja(null))}
        titulo={hoja === "aprobar" ? "Aprobar afiliación" : "Rechazar comprobante"}
        pie={
          <Boton type="button" onClick={aplicar} pendiente={aplicando} cargando="Guardando…" variante={hoja === "aprobar" ? "primario" : "secundario"}>
            {hoja === "aprobar" ? `Confirmar pago de ${usd(MONTO_AFILIACION)}` : "Rechazar y avisar"}
          </Boton>
        }
      >
        <div className="space-y-3.5">
          {hoja === "aprobar" ? (
            <>
              <Aviso tipo="info">Activa el plan Hacienda con la tarifa de afiliado por 1 mes ({usd(MONTO_AFILIACION)}) y deja el pago en el registro. Después la persona podrá traer sus animales.</Aviso>
              <Campo etiqueta="Recibido en pesos (opcional)">
                {(idc) => <input id={idc} inputMode="decimal" value={monto} onChange={(e) => setMonto(e.target.value)} className={CLASE_INPUT} placeholder="Ej. 80.000" />}
              </Campo>
              <Campo etiqueta="Referencia de Nequi (opcional)">
                {(idc) => <input id={idc} value={referencia} onChange={(e) => setReferencia(e.target.value)} maxLength={120} className={CLASE_INPUT} />}
              </Campo>
            </>
          ) : (
            <Campo etiqueta="Motivo" ayuda="La persona lo verá junto al aviso para enviar otro comprobante.">
              {(idc) => <textarea id={idc} value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={300} rows={3} className={`${CLASE_INPUT} py-3`} placeholder="Ej. El comprobante no se alcanza a leer." />}
            </Campo>
          )}
          {error ? <Aviso tipo="error">{error}</Aviso> : null}
        </div>
      </Sheet>
    </div>
  );
}
