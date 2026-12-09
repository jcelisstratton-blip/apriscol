"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { useToast } from "@/components/Toast";
import { autorizarFederacion, revocarFederacion } from "@/app/(app)/mas/federacion/actions";
import { FEDERACION } from "@/lib/federacion";

/**
 * Autorizar o dejar de compartir con la federación. `animalId` vacío = toda la finca. Se muestra siempre junto al texto que la persona acepta
 * (`TEXTO_AUTORIZACION`); dejar de compartir es un toque, porque no borra nada y se puede volver a autorizar.
 */
export function AccionFederacion({ animalId, activa, nombre }: { animalId?: string; activa: boolean; nombre: string }) {
  const [error, setError] = useState<string>();
  const [pendiente, iniciar] = useTransition();
  const router = useRouter();
  const toast = useToast();

  function ejecutar() {
    setError(undefined);
    iniciar(async () => {
      const r = activa ? await revocarFederacion(animalId) : await autorizarFederacion(animalId);
      if (!r.ok) return setError(r.error);
      toast.exito(activa ? `Dejaste de compartir ${nombre} con ${FEDERACION}` : `Compartes ${nombre} con ${FEDERACION}`);
      router.refresh();
    });
  }

  return (
    <div className="space-y-2.5">
      {error ? <Aviso tipo="error">{error}</Aviso> : null}
      <Boton type="button" variante={activa ? "secundario" : "primario"} pendiente={pendiente} cargando={activa ? "Quitando…" : "Autorizando…"} onClick={ejecutar}>
        {activa ? "Dejar de compartir" : `Autorizo compartir con ${FEDERACION}`}
      </Boton>
    </div>
  );
}
