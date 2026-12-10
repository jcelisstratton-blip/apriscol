"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { Boton, EnlaceBoton } from "@/components/Boton";
import { useToast } from "@/components/Toast";
import { solicitarCRG } from "@/app/(app)/mas/federacion/actions";
import { RUTA_AFILIARME } from "@/lib/crg";

/** Botón del CRG de una cría: «Solicitar CRG» para el afiliado (se revisan sus consecutivos) o «Afiliarse a FEDEANCO» para quien no lo es. */
export function SolicitarCrg({ partoId, animalId, afiliado }: { partoId: string; animalId: string; afiliado: boolean }) {
  const [error, setError] = useState<string>();
  const [pendiente, iniciar] = useTransition();
  const router = useRouter();
  const toast = useToast();

  if (!afiliado) return <EnlaceBoton href={RUTA_AFILIARME} variante="secundario">Afiliarse a FEDEANCO</EnlaceBoton>;

  function pedir() {
    setError(undefined);
    iniciar(async () => {
      const r = await solicitarCRG(partoId, animalId);
      if (!r.ok) return setError(r.error);
      toast.exito("Pediste el CRG");
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      {error ? <Aviso tipo="atencion">{error}</Aviso> : null}
      <Boton type="button" variante="secundario" pendiente={pendiente} cargando="Revisando…" onClick={pedir}>Solicitar CRG</Boton>
    </div>
  );
}
