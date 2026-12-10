import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { FormComprobante } from "@/components/FormComprobante";
import { PagoNequi } from "@/components/PagoNequi";
import { PantallaAuth } from "@/components/PantallaAuth";
import { obtenerContexto } from "@/lib/contexto";
import { PASOS_AFILIACION, type EstadoAfiliacion } from "@/lib/afiliacion";
import { datosNequi, pesosPorDolar } from "@/lib/pago-manual";
import { PRECIO_AFILIADO_FEDEANCO, pesos, usd } from "@/lib/planes";
import { crearClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Tu afiliación" };

/**
 * Paso de la afiliación a FEDEANCO tras crear la finca: pagar el primer mes de Hacienda con la tarifa de afiliado y adjuntar el comprobante; el equipo lo
 * aprueba y solo entonces se piden documento y microchip. Quien no tiene una afiliación en curso no ve nada aquí (se le manda a Hoy).
 */
export default async function PaginaAfiliacion() {
  const { user, finca, rol } = await obtenerContexto();
  const supabase = await crearClienteServidor();
  // Si el correo ya se verificó, la solicitud pasa a «correo verificado» (la base lo comprueba contra Supabase Auth).
  const { data: estadoBase } = await supabase.rpc("confirmar_correo_afiliado");
  const estado = (estadoBase as EstadoAfiliacion | null) ?? null;
  if (!estado) redirect("/");
  if (estado === "aprobada") redirect("/onboarding/animales");
  const paso = PASOS_AFILIACION[estado];

  const { data: propia } = await supabase.from("afiliaciones_federacion").select("motivo_rechazo").eq("user_id", user.id).maybeSingle();
  const cambio = await pesosPorDolar();
  const esPropietario = rol === "propietario";

  return (
    <PantallaAuth titulo={paso.titulo} subtitulo={paso.detalle}>
      {estado === "correo_verificado" ? (
        <>
          {propia?.motivo_rechazo ? <Aviso tipo="atencion">El equipo no pudo aprobar tu comprobante: {propia.motivo_rechazo}. Adjunta uno nuevo.</Aviso> : null}
          <PagoNequi
            titulo="Primer mes de Hacienda · tarifa de afiliado"
            monto={`${usd(PRECIO_AFILIADO_FEDEANCO)} al mes`}
            pesos={cambio ? pesos(PRECIO_AFILIADO_FEDEANCO * cambio) : null}
            nequi={datosNequi()}
            referencia={`${finca.nombre} · ${user.email ?? ""}`.trim()}
          />
          {esPropietario ? (
            <FormComprobante reenvio={Boolean(propia?.motivo_rechazo)} />
          ) : (
            <Aviso tipo="info">El comprobante lo envía el propietario de la finca.</Aviso>
          )}
        </>
      ) : null}
      {estado === "pago_enviado" ? <Aviso tipo="info">Recibimos tu comprobante. Esta página se actualiza cuando el equipo lo apruebe; puedes seguir usando Apriscol mientras tanto.</Aviso> : null}
      {estado === "correo_pendiente" ? <Aviso tipo="atencion">Todavía no hemos visto tu correo verificado. Abre el enlace del correo que te enviamos y vuelve aquí.</Aviso> : null}
      <Link href="/" className="text-center text-[0.9375rem] font-semibold text-musgo">
        {estado === "correo_verificado" ? "Pagar después" : "Ir a mi finca"}
      </Link>
    </PantallaAuth>
  );
}
