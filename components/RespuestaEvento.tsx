"use client";

import { useState, useTransition } from "react";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { useToast } from "@/components/Toast";
import { responderEvento } from "@/app/(app)/eventos/actions";
import type { DecisionEvento } from "@/lib/tipos";

/** Los botones de un evento por venir: decidir, o cambiar lo decidido mientras no haya pasado. */
export function RespuestaEvento({ eventoId, decision }: { eventoId: string; decision: DecisionEvento | null }) {
  const [error, setError] = useState<string>();
  const [cambiando, setCambiando] = useState(false);
  const [pendiente, iniciar] = useTransition();
  const toast = useToast();

  function responder(inscribe: boolean) {
    setError(undefined);
    iniciar(async () => {
      const r = await responderEvento(eventoId, inscribe);
      if (!r.ok) return setError(r.error);
      setCambiando(false);
      toast.exito(inscribe ? "Quedaste inscrito en el evento" : "Guardamos tu respuesta");
    });
  }

  if (decision && !cambiando) {
    return (
      <Boton type="button" variante="fantasma" onClick={() => setCambiando(true)}>
        Cambiar mi respuesta
      </Boton>
    );
  }
  return (
    <div className="space-y-2">
      {error ? <Aviso tipo="error">{error}</Aviso> : null}
      <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
        <Boton type="button" variante="primario" disabled={pendiente} onClick={() => responder(true)}>Inscribirme</Boton>
        <Boton type="button" variante="secundario" disabled={pendiente} onClick={() => responder(false)}>No me interesa</Boton>
      </div>
    </div>
  );
}
