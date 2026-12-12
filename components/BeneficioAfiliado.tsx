import { pesos, usd } from "@/lib/planes";

/** Lo que se ahorra un afiliado a FEDEANCO en el plan Hacienda frente a tomarlo sin afiliarse (precios pagando mes a mes). */
export function BeneficioAfiliado({ sinAfiliarse, afiliado, cambio }: { sinAfiliarse: number; afiliado: number; cambio: number | null }) {
  const ahorro = sinAfiliarse - afiliado;
  const enPesos = (n: number) => (cambio ? <span className="block text-sm font-normal text-humo">{pesos(n * cambio)} aprox.</span> : null);
  const filas = [
    { etiqueta: "Sin afiliarte", valor: sinAfiliarse, clase: "text-humo line-through" },
    { etiqueta: "Como afiliado", valor: afiliado, clase: "text-musgo" },
  ];
  return (
    <section className="rounded-2xl bg-papel p-4 ring-1 ring-arena">
      <h2 className="font-display text-lg font-semibold">Lo que ganas al afiliarte</h2>
      <p className="mt-1 text-[0.9375rem] leading-relaxed text-humo">El plan Hacienda de Apriscol, el más completo, al mes:</p>
      <dl className="mt-3 divide-y divide-arena">
        {filas.map((f) => (
          <div key={f.etiqueta} className="flex items-start justify-between gap-3 py-2.5">
            <dt className="font-medium">{f.etiqueta}</dt>
            <dd className="text-right">
              <span className={`text-lg font-semibold ${f.clase}`}>{usd(f.valor)}</span>
              {enPesos(f.valor)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 rounded-xl bg-musgo/10 px-3 py-2.5 text-[0.9375rem] font-semibold text-musgo-osc">
        Ahorras {usd(ahorro)} al mes: {usd(ahorro * 12)} al año{cambio ? ` (${pesos(ahorro * 12 * cambio)} aprox.)` : ""}.
      </p>
      <p className="mt-2 text-[0.8125rem] leading-relaxed text-humo">La afiliación tiene sus propios pagos a FEDEANCO, aparte de este plan. El soporte prioritario no va en la tarifa de afiliado.</p>
    </section>
  );
}
