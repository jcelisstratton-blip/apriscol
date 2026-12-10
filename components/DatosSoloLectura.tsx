/** Datos que no se pueden cambiar desde la app (vienen de FEDEANCO): se muestran como información, no como campos. */
export function DatosSoloLectura({ titulo, filas, nota }: { titulo: string; filas: { etiqueta: string; valor: string | null | undefined }[]; nota?: string }) {
  return (
    <section aria-label={titulo} className="space-y-2 rounded-2xl border border-arena bg-lana/60 p-4">
      <h2 className="text-sm font-semibold">{titulo}</h2>
      <dl className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
        {filas.map((f) => (
          <div key={f.etiqueta} className="min-w-0">
            <dt className="text-[0.8125rem] text-humo">{f.etiqueta}</dt>
            <dd className="text-[0.9375rem] font-semibold [overflow-wrap:anywhere]">{f.valor?.trim() ? f.valor : "No registrado"}</dd>
          </div>
        ))}
      </dl>
      {nota ? <p className="text-[0.8125rem] text-humo">{nota}</p> : null}
    </section>
  );
}
