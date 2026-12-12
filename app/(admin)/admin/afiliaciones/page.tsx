import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ShieldCheck } from "lucide-react";
import { Aviso } from "@/components/Aviso";
import { Encabezado } from "@/components/Encabezado";
import { EstadoVacio } from "@/components/EstadoVacio";
import { Insignia } from "@/components/Insignia";
import { RevisarAfiliacion } from "@/components/RevisarAfiliacion";
import { RevisarSoporte } from "@/components/RevisarSoporte";
import { formatoFecha } from "@/lib/fechas";
import { MONTO_AFILIACION } from "@/lib/afiliacion";
import { usd } from "@/lib/planes";
import { crearClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Afiliaciones FEDEANCO" };

/** Superadmin: comprobantes de pago de afiliados a FEDEANCO por revisar. Aprobar activa Hacienda con la tarifa de afiliado; nadie se autoactiva. */
export default async function PaginaAfiliaciones() {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("admin_listar_afiliaciones");
  const filas = data ?? [];
  const { data: soportesData, error: errorSoportes } = await supabase.rpc("admin_listar_soportes_afiliacion");
  const soportes = soportesData ?? [];
  const soportesPorRevisar = soportes.filter((x) => x.estado === "enviado");
  const soportesRevisados = soportes.filter((x) => x.estado !== "enviado");
  const porRevisar = filas.filter((f) => f.estado === "pago_enviado");
  const aprobadas = filas.filter((f) => f.estado === "aprobada");
  const dia = (iso: string | null) => (iso ? formatoFecha(iso.slice(0, 10), { day: "numeric", month: "short" }) : "");

  return (
    <>
      <Link href="/admin" className="-ml-2 mt-3 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-[0.9375rem] font-semibold text-musgo">
        <ChevronLeft className="size-5" strokeWidth={2} /> Panel global
      </Link>
      <Encabezado titulo="Afiliaciones FEDEANCO" subtitulo={`Primer mes de Hacienda a tarifa de afiliado (${usd(MONTO_AFILIACION)})`} />
      {error ? <Aviso tipo="error">{error.message}</Aviso> : null}
      {errorSoportes ? <Aviso tipo="error">{errorSoportes.message}</Aviso> : null}
      <section className="mb-8 space-y-3 lg:max-w-2xl" aria-label="Soportes de pago de Afiliarme">
        <h2 className="font-display text-xl font-semibold">Soportes de «Afiliarme»</h2>
        {soportesPorRevisar.length === 0 ? (
          <EstadoVacio icono={<ShieldCheck />} titulo="Sin soportes por revisar" descripcion="Cuando alguien adjunte el soporte de pago del formulario de afiliación, aparece aquí." />
        ) : (
          <ul className="grid grid-cols-1 gap-3">
            {soportesPorRevisar.map((x) => (
              <li key={x.id} className="min-w-0 space-y-3 rounded-3xl bg-papel p-4 ring-1 ring-arena">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    {x.nombre && x.nombre !== "Mi nombre" ? <p className="font-semibold [overflow-wrap:anywhere]">{x.nombre}</p> : null}
                    <p className="text-sm text-humo [overflow-wrap:anywhere]">{x.correo}</p>
                  </div>
                  <Insignia tono="aviso">Soporte enviado</Insignia>
                </div>
                <p className="text-xs text-humo">Enviado el {dia(x.created_at)}</p>
                <RevisarSoporte id={x.id} />
              </li>
            ))}
          </ul>
        )}
        {soportesRevisados.length > 0 ? (
          <ul className="grid grid-cols-1 gap-2">
            {soportesRevisados.map((x) => (
              <li key={x.id} className="flex min-w-0 items-start justify-between gap-3 rounded-2xl bg-papel p-3 ring-1 ring-arena">
                <div className="min-w-0">
                  <p className="text-sm [overflow-wrap:anywhere]">{x.correo}</p>
                  {x.motivo_rechazo ? <p className="text-xs text-humo [overflow-wrap:anywhere]">{x.motivo_rechazo}</p> : null}
                </div>
                <Insignia tono={x.estado === "aprobado" ? "ok" : "aviso"}>{x.estado === "aprobado" ? "Aprobado" : "Rechazado"} {dia(x.revisado_en)}</Insignia>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
      <section className="mb-8 space-y-3 lg:max-w-2xl" aria-label="Comprobantes por revisar">
        <h2 className="font-display text-xl font-semibold">Por revisar</h2>
        {porRevisar.length === 0 ? (
          <EstadoVacio icono={<ShieldCheck />} titulo="Nada por revisar" descripcion="Cuando un afiliado envíe su comprobante, aparece aquí." />
        ) : (
          <ul className="grid grid-cols-1 gap-3">
            {porRevisar.map((f) => (
              <li key={f.id} className="min-w-0 space-y-3 rounded-3xl bg-papel p-4 ring-1 ring-arena">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold [overflow-wrap:anywhere]">{f.finca_nombre ?? "Finca"}</p>
                    <p className="text-sm text-humo [overflow-wrap:anywhere]">{f.correo}</p>
                    {f.tercero_nombre ? <p className="text-sm text-humo [overflow-wrap:anywhere]">Afiliado: {f.tercero_nombre}</p> : null}
                  </div>
                  <Insignia tono="aviso">Comprobante enviado</Insignia>
                </div>
                <p className="text-xs text-humo">Enviado el {dia(f.pago_enviado_en)}</p>
                <RevisarAfiliacion id={f.id} />
              </li>
            ))}
          </ul>
        )}
      </section>
      {aprobadas.length > 0 ? (
        <section className="mb-8 space-y-3 lg:max-w-2xl" aria-label="Afiliaciones aprobadas">
          <h2 className="font-display text-xl font-semibold">Aprobadas</h2>
          <ul className="grid grid-cols-1 gap-2">
            {aprobadas.map((f) => (
              <li key={f.id} className="flex min-w-0 items-start justify-between gap-3 rounded-2xl bg-papel p-3 ring-1 ring-arena">
                <div className="min-w-0">
                  <p className="font-semibold [overflow-wrap:anywhere]">{f.finca_nombre ?? "Finca"}</p>
                  <p className="text-sm text-humo [overflow-wrap:anywhere]">{f.correo}</p>
                </div>
                <Insignia tono="ok">{dia(f.aprobada_en)}</Insignia>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
