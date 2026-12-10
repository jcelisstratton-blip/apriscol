"use client";

import { useActionState, useEffect, useTransition } from "react";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { Campo, CLASE_INPUT } from "@/components/Campo";
import { Cargando } from "@/components/Cargando";
import { traerAnimales, type EstadoFormTraer } from "@/app/(app)/libro/actions";
import { PRECIO_AFILIADO_FEDEANCO, usd } from "@/lib/planes";

/** Tras estos intentos fallidos se deja de pedir datos y se sigue con un plan normal (la base, además, limita los intentos por hora). */
const INTENTOS_MAXIMOS = 3;
type Estado = (NonNullable<EstadoFormTraer> & { fallos?: number }) | undefined;

/**
 * Paso único de «traer mis animales». `alFinalizar` cierra el paso (terminar u omitir) y lleva a lo siguiente. Cada socio tiene sus animales y
 * nada más: apenas se traen, el paso se cierra solo y la persona sigue, sin botones ni textos que sobren.
 */
export function FormTraerAnimales({ alFinalizar }: { alFinalizar: () => Promise<void> }) {
  const [estado, enviar, pendiente] = useActionState(async (anterior: Estado, form: FormData): Promise<Estado> => {
    const nuevo = await traerAnimales(anterior, form);
    const fallo = Boolean(nuevo?.resultado && !nuevo.resultado.encontrado);
    return { ...nuevo, fallos: (anterior?.fallos ?? 0) + (fallo ? 1 : 0) };
  }, undefined);
  const agotado = (estado?.fallos ?? 0) >= INTENTOS_MAXIMOS;
  const r = estado?.resultado;
  const trajo = Boolean(r && r.encontrado && r.importados > 0);
  const [, seguir] = useTransition();
  useEffect(() => {
    if (trajo) seguir(() => alFinalizar());
  }, [trajo, alFinalizar]);

  if (trajo && r?.encontrado) {
    return (
      <div className="space-y-4">
        <Aviso tipo="exito">
          Listo: trajimos {r.importados} {r.importados === 1 ? "animal" : "animales"} a tu finca. Tu plan Hacienda con la tarifa de afiliado ({usd(PRECIO_AFILIADO_FEDEANCO)} al
          mes) ya está activo.
        </Aviso>
        <Cargando texto="Te llevamos a tu finca…" />
      </div>
    );
  }

  if (agotado) {
    return (
      <div className="space-y-5">
        <Aviso tipo="atencion">
          No pudimos verificar tu afiliación a FEDEANCO con esos datos. Si estás afiliado, escríbenos y lo revisamos; mientras tanto puedes continuar y elegir un
          plan normal.
        </Aviso>
        <form action={alFinalizar}>
          <Boton type="submit">Continuar con un plan normal</Boton>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <form action={enviar} className="space-y-4">
        <Campo etiqueta="Tu número de documento" ayuda="Cédula o NIT del propietario registrado. Si es NIT, sirve con o sin el dígito de verificación.">
          {(id) => (
            <input
              id={id}
              name="documento"
              inputMode="numeric"
              autoComplete="off"
              required
              maxLength={20}
              className={CLASE_INPUT}
              placeholder="Solo números"
            />
          )}
        </Campo>

        <Campo
          etiqueta="Microchip de uno de tus animales"
          ayuda="Es el número del arete o microchip de cualquiera de tus animales registrados. Lo pedimos para confirmar que son tuyos."
        >
          {(id) => (
            <input
              id={id}
              name="chip"
              autoComplete="off"
              autoCapitalize="characters"
              required
              maxLength={30}
              className={CLASE_INPUT}
              placeholder="Como aparece en el arete"
            />
          )}
        </Campo>

        {estado?.error ? <Aviso tipo="error">{estado.error}</Aviso> : null}
        {r && !r.encontrado ? (
          <Aviso tipo="atencion">No pudimos confirmar tus animales con esos datos. Revisa el documento y el microchip e inténtalo de nuevo.</Aviso>
        ) : null}
        {r && r.encontrado && r.importados === 0 ? (
          <Aviso tipo="info">Los animales de ese documento ya están en una finca.</Aviso>
        ) : null}

        <Boton type="submit" pendiente={pendiente} cargando="Trayendo animales…" variante="primario">
          Traer mis animales
        </Boton>
      </form>
      <form action={alFinalizar}>
        <Boton type="submit" variante="fantasma">
          Omitir: registraré mis animales yo
        </Boton>
      </form>
      <p className="text-center text-sm text-humo">Esta opción es de una sola vez. Si omites, los animales nuevos los registras tú desde el hato.</p>
    </div>
  );
}
