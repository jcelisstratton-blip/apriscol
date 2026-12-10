import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { BotonCerrarSesion } from "@/components/BotonCerrarSesion";
import { FormComprobante } from "@/components/FormComprobante";
import { PagoNequi } from "@/components/PagoNequi";
import { PantallaAuth } from "@/components/PantallaAuth";
import { obtenerUsuario } from "@/lib/contexto";
import { PASOS_AFILIACION, type EstadoAfiliacion } from "@/lib/afiliacion";
import { datosNequi, pesosPorDolar } from "@/lib/pago-manual";
import { PRECIO_AFILIADO_FEDEANCO, pesos, usd } from "@/lib/planes";
import { crearClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Tu afiliación" };

/**
 * Paso de la afiliación a FEDEANCO tras verificar el correo y ANTES de tener finca: pagar el primer mes de Hacienda con la tarifa de afiliado y adjuntar el
 * comprobante (va a la carpeta de la persona). El equipo lo aprueba, crea la finca y solo entonces se piden documento y microchip. Quien no tiene una
 * afiliación en curso no ve nada aquí (se le manda a Hoy).
 */
export default async function PaginaAfiliacion() {
  const user = await obtenerUsuario();
  const supabase = await crearClienteServidor();
  // Si el correo ya se verificó, la solicitud pasa a «correo verificado» (la base lo comprueba contra Supabase Auth).
  const { data: estadoBase } = await supabase.rpc("confirmar_correo_afiliado");
  const estado = (estadoBase as EstadoAfiliacion | null) ?? null;
  if (!estado) redirect("/");
  // Aprobada: el equipo ya creó la finca; lo que sigue es documento + microchip (`/` lo decide: lleva allá mientras falte).
  if (estado === "aprobada") redirect("/");
  const paso = PASOS_AFILIACION[estado];

  const { data: propia } = await supabase.from("afiliaciones_federacion").select("motivo_rechazo").eq("user_id", user.id).maybeSingle();
  const cambio = await pesosPorDolar();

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
            referencia={user.email ?? "Afiliación FEDEANCO"}
          />
          <FormComprobante reenvio={Boolean(propia?.motivo_rechazo)} />
        </>
      ) : null}
      {estado === "pago_enviado" ? <Aviso tipo="info">Recibimos tu comprobante. Cuando el equipo lo apruebe, entra con tu usuario y tu contraseña y seguirás con tus animales.</Aviso> : null}
      {estado === "correo_pendiente" ? <Aviso tipo="atencion">Todavía no hemos visto tu correo verificado. Abre el enlace del correo que te enviamos y vuelve aquí.</Aviso> : null}
      <BotonCerrarSesion />
    </PantallaAuth>
  );
}
