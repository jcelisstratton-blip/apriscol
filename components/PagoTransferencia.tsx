import { Landmark } from "lucide-react";
import { Tarjeta } from "@/components/Tarjeta";
import type { CuentaPagoFedeanco } from "@/lib/tipos";

/** Cuánto y a qué cuenta bancaria se paga (transferencia). La cuenta y el valor salen de la base, nunca del código: si FEDEANCO cambia de cuenta, se cambia allí. */
export function PagoTransferencia({ titulo, monto, cuenta, referencia }: { titulo: string; monto: string | null; cuenta: Pick<CuentaPagoFedeanco, "banco" | "tipo_cuenta" | "numero_cuenta" | "titular"> | null; referencia: string }) {
  return (
    <Tarjeta titulo={titulo}>
      <div className="space-y-3">
        {monto ? (
          <p className="text-[0.9375rem]">
            Valor a pagar: <span className="font-semibold">{monto}</span>
          </p>
        ) : null}
        {cuenta ? (
          <>
            <div className="flex items-start gap-3">
              <Landmark className="mt-0.5 size-5 shrink-0 text-musgo" strokeWidth={1.75} aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm text-humo [overflow-wrap:anywhere]">
                  {cuenta.banco} · Cuenta de {cuenta.tipo_cuenta.toLowerCase()}
                  {cuenta.titular ? ` · a nombre de ${cuenta.titular}` : ""}
                </p>
                <p className="font-display text-2xl font-semibold tracking-tight [overflow-wrap:anywhere]">{cuenta.numero_cuenta}</p>
              </div>
            </div>
            <p className="text-[0.9375rem]">
              En el concepto de la transferencia escribe <span className="font-semibold [overflow-wrap:anywhere]">{referencia}</span> para reconocerla más rápido.
            </p>
          </>
        ) : (
          <p className="text-[0.9375rem]">El equipo de FEDEANCO te comparte los datos de la cuenta para pagar.</p>
        )}
      </div>
    </Tarjeta>
  );
}
