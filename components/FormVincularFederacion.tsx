"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { Campo, CLASE_INPUT } from "@/components/Campo";
import { vincularFederacion, type EstadoVincular } from "@/app/(app)/libro/actions";

/** Para cuentas anteriores al registro de afiliados: probar documento + microchip trae lo que FEDEANCO tiene de la persona y de su finca. */
export function FormVincularFederacion() {
  const [estado, enviar, pendiente] = useActionState<EstadoVincular, FormData>(vincularFederacion, undefined);
  const router = useRouter();
  useEffect(() => {
    if (estado?.ok) router.refresh();
  }, [estado, router]);
  return (
    <form action={enviar} className="space-y-4">
      <p className="text-sm text-humo">Si eres afiliado a FEDEANCO, confirma que eres tú y traemos tus datos y los de tu criadero. No se agregan animales.</p>
      <Campo etiqueta="Tu número de documento" ayuda="Cédula o NIT del propietario registrado.">
        {(id) => <input id={id} name="documento" inputMode="numeric" autoComplete="off" required maxLength={20} className={CLASE_INPUT} placeholder="Solo números" />}
      </Campo>
      <Campo etiqueta="Microchip de uno de tus animales" ayuda="El número del arete o microchip de cualquiera de tus animales registrados en la federación.">
        {(id) => <input id={id} name="chip" autoComplete="off" autoCapitalize="characters" required maxLength={30} className={CLASE_INPUT} placeholder="Como aparece en el arete" />}
      </Campo>
      {estado?.error ? <Aviso tipo="error">{estado.error}</Aviso> : null}
      {estado?.fallo ? <Aviso tipo="atencion">No pudimos confirmarlo con esos datos. Revisa el documento y el microchip e inténtalo de nuevo.</Aviso> : null}
      <Boton type="submit" pendiente={pendiente} cargando="Verificando…">
        Traer mis datos de FEDEANCO
      </Boton>
    </form>
  );
}
