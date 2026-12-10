"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { Campo, CLASE_INPUT } from "@/components/Campo";
import { CamposUbicacion } from "@/components/CamposUbicacion";
import { guardarMisDatos } from "@/app/(app)/mas/datos/actions";

export type DatosPersonales = { nombre: string; telefono: string; direccion: string; departamento: string; municipio: string; profesion: string; url: string };

/**
 * Los datos personales de la cuenta. Se envía con `onSubmit` para no borrar lo escrito si hay un error. `destino` es adónde se va al guardar
 * (por defecto «Más», con el aviso «Cambios guardados»); en el recorrido de afiliación es la pantalla siguiente.
 */
export function FormMisDatos({ inicial, destino = "/mas?guardado=1", omitir }: { inicial: DatosPersonales; destino?: string; omitir?: string }) {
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
          const r = await guardarMisDatos(datos);
          if (r.ok) router.push(destino);
          else setError(r.error);
        });
      }}
      className="space-y-5"
    >
      <Campo etiqueta="Tu nombre">
        {(id) => <input id={id} name="nombre" defaultValue={inicial.nombre} maxLength={120} autoComplete="name" className={CLASE_INPUT} />}
      </Campo>
      <Campo etiqueta="Tu celular" ayuda="Con él el asistente de Apriscol te reconoce. Si lo dejas vacío, se borra.">
        {(id) => <input id={id} name="telefono" type="tel" inputMode="tel" autoComplete="tel" defaultValue={inicial.telefono} maxLength={25} placeholder="Ej. 300 123 4567" className={CLASE_INPUT} />}
      </Campo>
      <Campo etiqueta="Dirección" ayuda="Opcional.">
        {(id) => <input id={id} name="direccion" defaultValue={inicial.direccion} maxLength={200} autoComplete="street-address" className={CLASE_INPUT} />}
      </Campo>
      <CamposUbicacion departamentoInicial={inicial.departamento} municipioInicial={inicial.municipio} />
      <Campo etiqueta="Profesión u oficio" ayuda="Opcional.">
        {(id) => <input id={id} name="profesion" defaultValue={inicial.profesion} maxLength={80} autoComplete="organization-title" className={CLASE_INPUT} />}
      </Campo>
      <Campo etiqueta="Página web o red social" ayuda="Opcional. Con https://, por ejemplo https://mifinca.co.">
        {(id) => <input id={id} name="url" type="url" inputMode="url" defaultValue={inicial.url} maxLength={200} autoComplete="url" className={CLASE_INPUT} placeholder="https://" />}
      </Campo>
      {error ? <Aviso tipo="error">{error}</Aviso> : null}
      <div className="space-y-2">
        <Boton type="submit" pendiente={pendiente} cargando="Guardando…">
          Guardar
        </Boton>
        {omitir ? (
          <Boton type="button" variante="fantasma" onClick={() => router.push(omitir)}>
            Omitir por ahora
          </Boton>
        ) : null}
      </div>
    </form>
  );
}
