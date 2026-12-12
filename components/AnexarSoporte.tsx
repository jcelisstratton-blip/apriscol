"use client";

import { useState, useTransition } from "react";
import { Aviso } from "@/components/Aviso";
import { ElegirSoporte } from "@/components/ElegirSoporte";
import { useToast } from "@/components/Toast";
import { anexarSoporteConsecutivos, prepararSoporteConsecutivos } from "@/app/(app)/mas/consecutivos/actions";
import { BUCKET_SOPORTES_CONSECUTIVOS } from "@/lib/afiliacion";

/** Para una solicitud pendiente sin soporte: al elegir el archivo queda anexado. */
export function AnexarSoporte({ solicitudId }: { solicitudId: string }) {
  const [ruta, setRuta] = useState("");
  const [error, setError] = useState<string>();
  const [pendiente, iniciar] = useTransition();
  const toast = useToast();
  return (
    <div className="mt-2 space-y-2">
      <ElegirSoporte
        bucket={BUCKET_SOPORTES_CONSECUTIVOS}
        preparar={prepararSoporteConsecutivos}
        ruta={ruta}
        deshabilitado={pendiente}
        rotulo="Falta el documento soporte: adjúntalo"
        onRuta={(nueva) => {
          setRuta(nueva);
          setError(undefined);
          iniciar(async () => {
            const r = await anexarSoporteConsecutivos(solicitudId, nueva);
            if (!r.ok) return setError(r.error);
            toast.exito("Soporte adjuntado");
          });
        }}
      />
      {error ? <Aviso tipo="error">{error}</Aviso> : null}
    </div>
  );
}
