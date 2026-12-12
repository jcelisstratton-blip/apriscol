"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, X } from "lucide-react";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { Campo, CLASE_INPUT } from "@/components/Campo";
import { Sheet } from "@/components/Sheet";
import { useToast } from "@/components/Toast";
import { enlaceSoporte, resolverSoporte } from "@/app/(admin)/admin/afiliaciones/actions";

/** Superadmin: abrir el soporte de pago de «Afiliarme a FEDEANCO» y aprobarlo con un clic o rechazarlo con un motivo (la persona lo verá y podrá enviar otro). */
export function RevisarSoporte({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  const [rechazando, setRechazando] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [abriendo, iniciarAbrir] = useTransition();
  const [aplicando, iniciarAplicar] = useTransition();

  const ver = () =>
    iniciarAbrir(async () => {
      setError(null);
      const r = await enlaceSoporte(id);
      if (r.ok) window.open(r.url, "_blank", "noopener,noreferrer");
      else setError(r.error);
    });

  const resolver = (aprobar: boolean) =>
    iniciarAplicar(async () => {
      setError(null);
      const r = await resolverSoporte(id, aprobar, motivo);
      if (!r.ok) return setError(r.error);
      toast.exito(r.detalle);
      setRechazando(false);
      router.refresh();
    });

  return (
    <div className="space-y-2">
      <Boton type="button" variante="secundario" onClick={ver} pendiente={abriendo} cargando="Abriendo…">
        <ExternalLink className="size-4" strokeWidth={2} aria-hidden="true" /> Ver soporte
      </Boton>
      <Boton type="button" onClick={() => resolver(true)} pendiente={aplicando && !rechazando} cargando="Guardando…">
        <Check className="size-4" strokeWidth={2.4} aria-hidden="true" /> Aprobar pago
      </Boton>
      <Boton type="button" variante="fantasma" onClick={() => { setError(null); setRechazando(true); }}>
        <X className="size-4" strokeWidth={2.2} aria-hidden="true" /> Rechazar soporte
      </Boton>
      {error && !rechazando ? <Aviso tipo="error">{error}</Aviso> : null}
      <Sheet
        abierta={rechazando}
        onCerrar={() => (aplicando ? undefined : setRechazando(false))}
        titulo="Rechazar soporte"
        pie={<Boton type="button" variante="secundario" onClick={() => resolver(false)} pendiente={aplicando} cargando="Guardando…">Rechazar y avisar</Boton>}
      >
        <div className="space-y-3.5">
          <Campo etiqueta="Motivo" ayuda="La persona lo verá junto al aviso para enviar otro soporte.">
            {(idc) => <textarea id={idc} value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={300} rows={3} className={`${CLASE_INPUT} py-3`} placeholder="Ej. El soporte no se alcanza a leer." />}
          </Campo>
          {error ? <Aviso tipo="error">{error}</Aviso> : null}
        </div>
      </Sheet>
    </div>
  );
}
