"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { Boton, EnlaceBoton } from "@/components/Boton";
import { Campo } from "@/components/Campo";
import { Selector } from "@/components/Selector";
import { useToast } from "@/components/Toast";
import { solicitarCRG } from "@/app/(app)/mas/federacion/actions";
import { avisoFaltantes, avisoSinChips, consecutivosSugeridos, NOMBRE_FORMULARIO, RUTA_AFILIARME } from "@/lib/crg";
import type { ConsecutivosCrg } from "@/lib/tipos";

/**
 * Botón del CRG de una cría. Afiliado: «Solicitar CRG» abre la lista de sus consecutivos disponibles (uno por formulario, el más bajo ya elegido) y, al
 * confirmar, esos consecutivos quedan usados. Si le falta alguno, el aviso dice cuál. No afiliado: «Afiliarse a FEDEANCO».
 */
export function SolicitarCrg({ partoId, animalId, consecutivos }: { partoId: string; animalId: string; consecutivos: ConsecutivosCrg }) {
  const [error, setError] = useState<string>();
  const [abierto, setAbierto] = useState(false);
  const [intentado, setIntentado] = useState(false);
  const [elegidos, setElegidos] = useState<Record<string, number>>(() => consecutivosSugeridos(consecutivos));
  // El chip es físico (se le pone al animal): no se elige solo, lo escoge la persona.
  const [chip, setChip] = useState<number>();
  const [pendiente, iniciar] = useTransition();
  const router = useRouter();
  const toast = useToast();

  if (!consecutivos.afiliado) return <EnlaceBoton href={`${RUTA_AFILIARME}?volver=${encodeURIComponent(`/reproduccion/partos/${partoId}`)}`} variante="secundario">Afiliarse a FEDEANCO</EnlaceBoton>;

  const sinChips = avisoSinChips(consecutivos);
  const faltaForm = avisoFaltantes(consecutivos);
  const faltan = [faltaForm, sinChips].filter(Boolean).join(" ") || null;

  function confirmar() {
    setError(undefined);
    if (!chip) return setError("Elige el chip del nacido.");
    iniciar(async () => {
      const r = await solicitarCRG(partoId, animalId, consecutivos.requeridos.map((f) => elegidos[f.codigo]).filter((n): n is number => Boolean(n)), chip);
      if (!r.ok) return setError(r.error);
      toast.exito("Pediste el CRG");
      router.refresh();
    });
  }

  if (!abierto) {
    return (
      <div className="space-y-2">
        {faltan && intentado ? (
          <>
            <Aviso tipo="atencion">{faltan}</Aviso>
            {faltaForm ? (
              <EnlaceBoton href="/mas/consecutivos" variante="secundario">
                Pedir consecutivos
              </EnlaceBoton>
            ) : null}
          </>
        ) : null}
        <Boton type="button" variante="secundario" onClick={() => (faltan ? setIntentado(true) : setAbierto(true))}>Solicitar CRG</Boton>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl bg-papel p-3.5 ring-1 ring-arena">
      <p className="text-sm text-humo">Elige el consecutivo que usarás de cada formulario y el chip de la cría. Al confirmar quedan como usados.</p>
      {consecutivos.requeridos.map((f) => (
        <Campo key={f.codigo} etiqueta={`${f.codigo} · ${NOMBRE_FORMULARIO[f.codigo] ?? "formulario"}`} ayuda={`${f.disponibles} disponible${f.disponibles === 1 ? "" : "s"}.`}>
          {(id) => (
            <Selector
              id={id}
              valor={elegidos[f.codigo] ?? ""}
              onCambio={(v) => v !== "" && setElegidos((e) => ({ ...e, [f.codigo]: Number(v) }))}
              titulo={`Consecutivo ${f.codigo}`}
              opciones={f.numeros.map((n) => ({ valor: n.id, etiqueta: n.numero }))}
            />
          )}
        </Campo>
      ))}
      <Campo etiqueta="Chip del nacido" ayuda={`${consecutivos.chips.length} disponible${consecutivos.chips.length === 1 ? "" : "s"}. Es el que le pondrás a la cría.`}>
        {(id) => (
          <Selector id={id} valor={chip ?? ""} onCambio={(v) => v !== "" && setChip(Number(v))} titulo="Chip del nacido" opciones={consecutivos.chips.map((c) => ({ valor: c.id, etiqueta: c.chip }))} />
        )}
      </Campo>
      {error ? <Aviso tipo="error">{error}</Aviso> : null}
      <Boton type="button" variante="primario" pendiente={pendiente} cargando="Enviando…" onClick={confirmar}>Confirmar solicitud</Boton>
      <Boton type="button" variante="fantasma" onClick={() => setAbierto(false)} disabled={pendiente}>Cancelar</Boton>
    </div>
  );
}
