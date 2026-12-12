import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { AnexarSoporte } from "@/components/AnexarSoporte";
import { Aviso } from "@/components/Aviso";
import { EnlaceBoton } from "@/components/Boton";
import { Encabezado } from "@/components/Encabezado";
import { FormConsecutivos } from "@/components/FormConsecutivos";
import { PagoTransferencia } from "@/components/PagoTransferencia";
import { Insignia } from "@/components/Insignia";
import { Tarjeta } from "@/components/Tarjeta";
import { obtenerContexto } from "@/lib/contexto";
import { RUTA_AFILIARME } from "@/lib/crg";
import { FEDERACION } from "@/lib/federacion";
import { formatoFecha } from "@/lib/fechas";
import { NOTA_SOPORTE_CONSECUTIVOS } from "@/lib/formularios";
import { dinero } from "@/lib/moneda";
import { puedeGestionar } from "@/lib/permisos";
import { crearClienteServidor } from "@/lib/supabase/server";
import type { MisConsecutivos } from "@/lib/tipos";

export const metadata: Metadata = { title: "Consecutivos" };

/** Consecutivos de los formularios de FEDEANCO: pedirlos y ver en qué va cada solicitud. La federación las aprueba y genera los números. */
export default async function PaginaConsecutivos() {
  const { rol } = await obtenerContexto();
  if (!puedeGestionar(rol)) redirect("/mas");
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("mis_consecutivos");
  if (error) throw new Error(error.message);
  const c = data as MisConsecutivos;
  // La cuenta sale de la base (hoy FEDEANCO tiene una sola, la de sus pagos de afiliación).
  const { data: cuenta } = await supabase.from("cuentas_pago_fedeanco").select("banco, tipo_cuenta, numero_cuenta, titular").eq("concepto", "afiliacion").eq("activa", true).maybeSingle();
  const valorDe = (s: MisConsecutivos["solicitudes"][number]) => (s.valor_unitario ? s.valor_unitario * s.cantidad : null);
  // Lo pedido que todavía no tiene soporte de pago.
  const porPagar = c.solicitudes.filter((s) => !s.aprobada_en && !s.con_soporte).reduce((t, s) => t + (valorDe(s) ?? 0), 0);

  return (
    <>
      <Link href="/mas" className="-ml-2 mt-3 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-[0.9375rem] font-semibold text-musgo lg:hidden">
        <ChevronLeft className="size-5" strokeWidth={2} /> Más
      </Link>
      <Encabezado titulo="Consecutivos" subtitulo={`Formularios de ${FEDERACION} para manejar tu aprisco`} />
      <div className="space-y-3.5 lg:max-w-2xl">
        {!c.afiliado ? (
          <Tarjeta titulo="Para afiliados">
            <p className="mb-3 text-[0.9375rem] leading-relaxed">Los consecutivos se piden a {FEDERACION} y son para sus afiliados.</p>
            <EnlaceBoton href={RUTA_AFILIARME} variante="secundario">
              Afiliarse a {FEDERACION}
            </EnlaceBoton>
          </Tarjeta>
        ) : (
          <>
            <Tarjeta titulo="Pedir consecutivos">
              <p className="mb-4 text-[0.9375rem] leading-relaxed text-humo">Elige el formulario y cuántos necesitas. {FEDERACION} revisa la solicitud y, al aprobarla, te asigna los números.</p>
              <FormConsecutivos formularios={c.formularios} cuenta={cuenta} />
            </Tarjeta>
            {porPagar > 0 ? (
              <PagoTransferencia titulo="Pago de tus solicitudes pendientes" monto={dinero(porPagar)} cuenta={cuenta} referencia="Consecutivos FEDEANCO" />
            ) : null}
            <Tarjeta titulo="Tus solicitudes">
              {c.solicitudes.some((s) => !s.con_soporte && !s.aprobada_en) ? <Aviso tipo="info" className="mb-2">{NOTA_SOPORTE_CONSECUTIVOS}</Aviso> : null}
              {c.solicitudes.length === 0 ? (
                <p className="text-[0.9375rem] text-humo">Ninguna todavía.</p>
              ) : (
                <ul className="divide-y divide-arena">
                  {c.solicitudes.map((s) => (
                    <li key={s.id} className="py-2.5 text-[0.9375rem]">
                      <div className="flex items-center justify-between gap-3">
                        <span className="min-w-0 font-medium">
                          {s.formulario} · {s.cantidad}
                        </span>
                        <Insignia tono={s.aprobada_en ? "ok" : "aviso"}>{s.aprobada_en ? "Aprobada" : "Pendiente"}</Insignia>
                      </div>
                      <p className="text-sm text-humo [overflow-wrap:anywhere]">
                        Pedida el {formatoFecha(s.solicitada_en.slice(0, 10))}
                        {valorDe(s) ? ` · Valor: ${dinero(valorDe(s))}` : ""}
                        {s.numeros?.length ? ` · Números: ${s.numeros.join(", ")}` : ""}
                        {s.nota ? ` · ${s.nota}` : ""}
                        {s.con_soporte ? " · Con soporte" : ""}
                      </p>
                      {!s.con_soporte && !s.aprobada_en ? <AnexarSoporte solicitudId={s.id} /> : null}
                    </li>
                  ))}
                </ul>
              )}
            </Tarjeta>
          </>
        )}
      </div>
    </>
  );
}
