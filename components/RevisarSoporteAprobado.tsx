"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { consultarSoporte } from "@/app/onboarding/afiliarme/actions";

/** «Revisar verificación de pago»: si el equipo ya aprobó el soporte, sigue a llenar los datos; si no, dice que intente más tarde. */
export function RevisarSoporteAprobado() {
  const router = useRouter();
  const [revisando, setRevisando] = useState(false);
  const [aunNo, setAunNo] = useState(false);
  const revisar = async () => {
    setRevisando(true);
    setAunNo(false);
    try {
      const { aprobado } = await consultarSoporte();
      if (aprobado) router.push("/onboarding/afiliarme/datos");
      else setAunNo(true);
    } catch {
      setAunNo(true);
    } finally {
      setRevisando(false);
    }
  };
  return (
    <div className="space-y-3">
      {aunNo ? <Aviso tipo="atencion">Todavía no han verificado tu pago. Intenta de nuevo más tarde. Puedes cerrar esta ventana: al volver a entrar con tu correo y tu contraseña, retomas justo aquí.</Aviso> : null}
      <Boton type="button" pendiente={revisando} cargando="Revisando…" onClick={revisar}>
        Revisar verificación de pago
      </Boton>
    </div>
  );
}
