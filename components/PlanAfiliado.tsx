"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { Tarjeta } from "@/components/Tarjeta";
import { pagarPlanAfiliado } from "@/app/(app)/mas/plan/actions";
import { formatoFecha } from "@/lib/fechas";

/**
 * El plan del afiliado a FEDEANCO: no se cambia. Lo que ya pagó se respeta hasta su fecha y lo que pague ahora cuenta desde ese día.
 * `pagado`: ya está en el plan de afiliado; `pendiente`: ya pidió el pago (los datos de Nequi van debajo).
 */
export function PlanAfiliado({ pagado, planActual, venceEn, hoy, mensual, pendiente }: { pagado: boolean; planActual: string; venceEn: string | null; hoy: string; mensual: string; pendiente: boolean }) {
  const router = useRouter();
  const [enviando, iniciar] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const hasta = venceEn && venceEn >= hoy ? formatoFecha(venceEn, { day: "numeric", month: "long", year: "numeric" }) : null;

  return (
    <Tarjeta titulo="Tu plan como afiliado a FEDEANCO">
      <div className="space-y-3">
        <p className="text-[0.9375rem]">
          Por usar la app pagas <span className="font-semibold">{mensual} al mes</span> (plan de afiliado, con todo lo de Hacienda).
        </p>
        {hasta ? (
          <p className="text-[0.9375rem] text-humo">
            {pagado ? `Lo que tienes pagado llega hasta el ${hasta}.` : `Tu plan ${planActual} sigue pagado hasta el ${hasta}. Lo que pagues ahora cuenta desde ese día: no pierdes nada.`}
          </p>
        ) : null}
        {!pagado && !pendiente ? (
          <Boton
            type="button"
            pendiente={enviando}
            cargando="Un momento…"
            onClick={() =>
              iniciar(async () => {
                setError(null);
                const r = await pagarPlanAfiliado();
                if (!r.ok) return setError(r.error);
                router.refresh();
              })
            }
          >
            Pagar {mensual}
          </Boton>
        ) : null}
        {error ? <Aviso tipo="error">{error}</Aviso> : null}
      </div>
    </Tarjeta>
  );
}
