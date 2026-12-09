"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { useToast } from "@/components/Toast";
import { pedirNuevaRevision, solicitarRegistro } from "@/app/(app)/mas/federacion/actions";
import { FEDERACION } from "@/lib/federacion";

/**
 * Pedir el registro de un animal con la federación, o pedir otra revisión cuando quedó con observaciones. Se muestra siempre junto al texto que la persona
 * acepta (`TEXTO_AUTORIZACION`). Pedir no comparte nada: lo comparte la aprobación, que es definitiva.
 */
export function AccionFederacion({ animalId, accion }: { animalId: string; accion: "solicitar" | "nueva_revision" }) {
  const [error, setError] = useState<string>();
  const [pendiente, iniciar] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const nueva = accion === "nueva_revision";

  function ejecutar() {
    setError(undefined);
    iniciar(async () => {
      const r = nueva ? await pedirNuevaRevision(animalId) : await solicitarRegistro(animalId);
      if (!r.ok) return setError(r.error);
      toast.exito(nueva ? "Pediste una nueva revisión" : `Pediste el registro con ${FEDERACION}`);
      router.refresh();
    });
  }

  return (
    <div className="space-y-2.5">
      {error ? <Aviso tipo="error">{error}</Aviso> : null}
      <Boton type="button" variante="primario" pendiente={pendiente} cargando="Enviando…" onClick={ejecutar}>
        {nueva ? "Pedir nueva revisión" : `Solicitar registro con ${FEDERACION}`}
      </Boton>
    </div>
  );
}
