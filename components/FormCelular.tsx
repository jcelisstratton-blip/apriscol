"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Boton } from "@/components/Boton";
import { Campo, CLASE_INPUT } from "@/components/Campo";
import { guardarCelular } from "@/app/(app)/mas/celular/actions";

/** El celular de la cuenta. Se envía con `onSubmit` para no borrar lo escrito si hay un error; al guardar vuelve a «Más» con «Cambios guardados». */
export function FormCelular({ actual }: { actual: string }) {
  const [texto, setTexto] = useState(actual);
  const [error, setError] = useState<string>();
  const [pendiente, iniciar] = useTransition();
  const router = useRouter();
  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        setError(undefined);
        iniciar(async () => {
          const r = await guardarCelular(texto);
          if (r.ok) router.push("/mas?guardado=1");
          else setError(r.error);
        });
      }}
      className="space-y-4"
    >
      <Campo etiqueta="Tu celular" error={error} ayuda="Si lo dejas vacío, se borra.">
        {(id) => <input id={id} type="tel" inputMode="tel" autoComplete="tel" value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={25} placeholder="Ej. 300 123 4567" className={CLASE_INPUT} />}
      </Campo>
      <Boton type="submit" pendiente={pendiente} cargando="Guardando…">
        Guardar
      </Boton>
    </form>
  );
}
