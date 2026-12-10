"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Boton } from "@/components/Boton";

/** «Ya me aprobaron»: vuelve a consultar la afiliación; si el equipo ya aprobó el pago, la página lleva sola al siguiente paso. */
export function RevisarAprobacion() {
  const router = useRouter();
  const [revisando, setRevisando] = useState(false);
  return (
    <Boton
      type="button"
      pendiente={revisando}
      cargando="Revisando…"
      onClick={() => {
        setRevisando(true);
        router.refresh();
        setTimeout(() => setRevisando(false), 1500);
      }}
    >
      Revisar si ya me aprobaron
    </Boton>
  );
}
