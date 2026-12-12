"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { Campo, CLASE_INPUT } from "@/components/Campo";
import { guardarInventarioAfiliado } from "@/app/onboarding/afiliarme/actions";
import { GRUPOS_INVENTARIO } from "@/lib/afiliado-nuevo";

export type RazaOpcion = { id: number; nombre: string; especie: string };

/** Paso 3 del afiliado nuevo: razas que tiene (se encienden como chips) y cuántos animales de cada categoría. Termina en la elección del plan. */
export function FormInventarioAfiliado({ razas, inicial }: { razas: RazaOpcion[]; inicial: { razas: number[]; cantidades: Record<string, number> } }) {
  const [elegidas, setElegidas] = useState<number[]>(inicial.razas);
  const [error, setError] = useState<string>();
  const [pendiente, iniciar] = useTransition();
  const router = useRouter();
  const alternar = (id: number) => setElegidas((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]));
  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        const datos = new FormData(ev.currentTarget);
        setError(undefined);
        iniciar(async () => {
          const r = await guardarInventarioAfiliado(datos);
          if (r.ok) router.push("/onboarding/plan");
          else setError(r.error);
        });
      }}
      className="space-y-6"
    >
      <input type="hidden" name="razas" value={elegidas.join(",")} />
      <p className="text-[0.9375rem] text-humo">Marca todas las razas que tengas, de cabras y de ovejas: puedes elegir varias.</p>
      {GRUPOS_INVENTARIO.map((g) => (
        <fieldset key={g.especie} className="min-w-0 space-y-3">
          <legend className="font-display text-lg font-semibold">{g.titulo}</legend>
          <p className="text-sm font-semibold">Razas de {g.titulo.toLowerCase()}</p>
          <div role="group" aria-label={`Razas de ${g.titulo.toLowerCase()}`} className="flex flex-wrap gap-2">
            {razas.filter((r) => r.especie === g.especie).map((r) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={elegidas.includes(r.id)}
                onClick={() => alternar(r.id)}
                className={`min-h-11 rounded-full px-4 text-sm font-semibold transition ${elegidas.includes(r.id) ? "bg-musgo text-sobre-musgo" : "bg-papel text-humo ring-1 ring-arena"}`}
              >
                {r.nombre}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3">
            {g.categorias.map((c) => (
              <Campo key={c.clave} etiqueta={c.etiqueta}>
                {(id) => <input id={id} name={c.clave} inputMode="numeric" defaultValue={String(inicial.cantidades[c.clave] ?? 0)} maxLength={6} className={CLASE_INPUT} />}
              </Campo>
            ))}
          </div>
        </fieldset>
      ))}
      {error ? <Aviso tipo="error">{error}</Aviso> : null}
      <Boton type="submit" pendiente={pendiente} cargando="Guardando…">Guardar y terminar</Boton>
    </form>
  );
}
