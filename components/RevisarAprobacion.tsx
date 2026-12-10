"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { consultarAprobacion } from "@/app/onboarding/afiliacion/actions";

/** «Revisar si ya me aprobaron»: si el pago ya está aprobado, sigue al paso siguiente; si no, dice que intente más tarde. */
export function RevisarAprobacion() {
  const router = useRouter();
  const [revisando, setRevisando] = useState(false);
  const [aunNo, setAunNo] = useState(false);
  const revisar = async () => {
    setRevisando(true);
    setAunNo(false);
    try {
      const { aprobada } = await consultarAprobacion();
      if (aprobada) router.refresh();
      else setAunNo(true);
    } catch {
      setAunNo(true);
    } finally {
      setRevisando(false);
    }
  };
  return (
    <div className="space-y-3">
      {aunNo ? <Aviso tipo="atencion">Todavía no han aprobado tu pago. Intenta de nuevo más tarde. Puedes cerrar esta ventana: al volver a entrar con tu correo y tu contraseña, retomas justo aquí.</Aviso> : null}
      <Boton type="button" pendiente={revisando} cargando="Revisando…" onClick={revisar}>
        Revisar si ya me aprobaron
      </Boton>
    </div>
  );
}
