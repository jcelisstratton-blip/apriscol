import type { Metadata } from "next";
import { Aviso } from "@/components/Aviso";
import { EnlaceBoton } from "@/components/Boton";
import { FormComprobante } from "@/components/FormComprobante";
import { PagoTransferencia } from "@/components/PagoTransferencia";
import { PantallaAuth } from "@/components/PantallaAuth";
import { RevisarAprobacion } from "@/components/RevisarAprobacion";
import { TarjetaSalir } from "@/components/TarjetaSalir";
import { RecuadroTarjetas } from "@/components/TarjetaOpcion";
import { estadoSoporte } from "@/lib/afiliacion";
import { obtenerUsuario } from "@/lib/contexto";
import { pesos } from "@/lib/planes";
import { crearClienteServidor } from "@/lib/supabase/server";
import { enviarSoporteAfiliacion } from "./actions";

export const metadata: Metadata = { title: "Afiliarme a FEDEANCO" };

/** Nombre de la fila del formulario en `tarifas_afiliacion`. */
const CATEGORIA_FORMULARIO = "FORMULARIO DE AFILIACION";

/**
 * Quien eligió «Afiliarme a FEDEANCO» en «Elige tu plan» ve aquí cuánto y a dónde pagar el formulario de afiliación. El valor sale de `tarifas_afiliacion` y la
 * cuenta de `cuentas_pago_fedeanco` (la activa): nada va quemado, así FEDEANCO puede cambiarlos sin tocar el código. Después de pagar adjunta el soporte (va a
 * `solicitudes_afiliacion_soporte`); cómo se aprueba a quien no está en terceros el equipo aún no lo define, así que por ahora solo queda registrado.
 */
export default async function PaginaAfiliarme() {
  const user = await obtenerUsuario();
  const supabase = await crearClienteServidor();
  const [{ data: tarifa }, { data: cuenta }, { data: soportes }] = await Promise.all([
    supabase.from("tarifas_afiliacion").select("afiliacion").eq("categoria", CATEGORIA_FORMULARIO).maybeSingle(),
    supabase.from("cuentas_pago_fedeanco").select("banco, tipo_cuenta, numero_cuenta, titular").eq("concepto", "afiliacion").eq("activa", true).maybeSingle(),
    supabase.from("solicitudes_afiliacion_soporte").select("estado, motivo_rechazo").eq("user_id", user.id).order("created_at", { ascending: false }).limit(20),
  ]);
  const soporte = estadoSoporte(soportes);
  // Con un pago enviado o aprobado no se vuelve a pedir: solo se cobra si no ha enviado nada o si el equipo lo rechazó.
  const cobrar = !soporte || soporte.estado === "rechazado";
  return (
    <PantallaAuth
      titulo="Afiliarme a FEDEANCO"
      subtitulo={
        cobrar
          ? "Paga el formulario de afiliación por transferencia bancaria. Si prefieres, también puedes empezar con un plan y afiliarte después."
          : soporte.estado === "aprobado"
            ? "Tu pago ya fue aprobado. No tienes que pagar de nuevo."
            : "Tu pago está en revisión. No tienes que pagar de nuevo."
      }
    >
      {cobrar ? (
        <>
          {soporte ? <Aviso tipo="atencion">El equipo no pudo aprobar tu soporte{soporte.motivo ? `: ${soporte.motivo}` : ""}. Adjunta uno nuevo.</Aviso> : null}
          <PagoTransferencia titulo="Formulario de afiliación a FEDEANCO" monto={tarifa ? pesos(tarifa.afiliacion) : null} cuenta={cuenta} referencia="Afiliación FEDEANCO" />
          <FormComprobante reenvio={Boolean(soporte)} enviar={enviarSoporteAfiliacion} textos={{ adjuntar: "Adjuntar soporte de pago", enviar: "Enviar soporte" }} />
        </>
      ) : soporte.estado === "aprobado" ? (
        <>
          <Aviso tipo="exito">Tu pago de la afiliación fue aprobado. Sigue creando tu finca.</Aviso>
          <EnlaceBoton href="/onboarding?plan=cria">Crear mi finca</EnlaceBoton>
        </>
      ) : (
        <>
          <Aviso tipo="exito">Recibimos tu soporte de pago. El equipo lo revisa y te avisa; no tienes que hacer nada más por ahora.</Aviso>
          <RevisarAprobacion />
        </>
      )}
      <EnlaceBoton href="/onboarding/plan" variante="secundario">Volver a los planes</EnlaceBoton>
      <RecuadroTarjetas compacto>
        <TarjetaSalir />
      </RecuadroTarjetas>
    </PantallaAuth>
  );
}
