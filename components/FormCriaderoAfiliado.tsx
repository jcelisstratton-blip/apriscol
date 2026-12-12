"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { Campo, CLASE_INPUT } from "@/components/Campo";
import { CamposUbicacion } from "@/components/CamposUbicacion";
import { guardarCriaderoAfiliado } from "@/app/onboarding/afiliarme/actions";

export type DatosCriadero = { criadero: string; direccion: string; departamento: string; municipio: string };

/** Paso 2 del afiliado nuevo: su criadero. El prefijo no se pide: la base asigna uno al enviar toda la información. */
export function FormCriaderoAfiliado({ inicial }: { inicial: DatosCriadero }) {
  const [error, setError] = useState<string>();
  const [pendiente, iniciar] = useTransition();
  const router = useRouter();
  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        const datos = new FormData(ev.currentTarget);
        setError(undefined);
        iniciar(async () => {
          const r = await guardarCriaderoAfiliado(datos);
          if (r.ok) router.push("/onboarding/afiliarme/datos?paso=inventario");
          else setError(r.error);
        });
      }}
      className="space-y-5"
    >
      <Campo etiqueta="Nombre del criadero">
        {(id) => <input id={id} name="criadero" defaultValue={inicial.criadero} required maxLength={120} className={CLASE_INPUT} />}
      </Campo>
      <Campo etiqueta="Dirección o vereda" ayuda="Opcional.">
        {(id) => <input id={id} name="direccion" defaultValue={inicial.direccion} maxLength={200} className={CLASE_INPUT} />}
      </Campo>
      <CamposUbicacion departamentoInicial={inicial.departamento} municipioInicial={inicial.municipio} />
      {error ? <Aviso tipo="error">{error}</Aviso> : null}
      <Boton type="submit" pendiente={pendiente} cargando="Guardando…">Guardar y seguir</Boton>
    </form>
  );
}
