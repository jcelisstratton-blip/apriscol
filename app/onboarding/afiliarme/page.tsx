import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { EnlaceBoton } from "@/components/Boton";
import { FormComprobante } from "@/components/FormComprobante";
import { PagoTransferencia } from "@/components/PagoTransferencia";
import { PantallaAuth } from "@/components/PantallaAuth";
import { BeneficioAfiliado } from "@/components/BeneficioAfiliado";
import { RevisarSoporteAprobado } from "@/components/RevisarSoporteAprobado";
import { TarjetaSalir } from "@/components/TarjetaSalir";
import { RecuadroTarjetas } from "@/components/TarjetaOpcion";
import { estadoSoporte } from "@/lib/afiliacion";
import { obtenerUsuario } from "@/lib/contexto";
import { pesosPorDolar } from "@/lib/pago-manual";
import { destinoSeguro } from "@/lib/redireccion";
import { PRECIO_AFILIADO_FEDEANCO, pesos, planPorId } from "@/lib/planes";
import { crearClienteServidor } from "@/lib/supabase/server";
import { enviarSoporteAfiliacion } from "./actions";

export const metadata: Metadata = { title: "Afiliarme a FEDEANCO" };

/** Nombre de la fila del formulario en `tarifas_afiliacion`. */
const CATEGORIA_FORMULARIO = "FORMULARIO DE AFILIACION";

/**
 * Quien eligió «Afiliarme a FEDEANCO» en «Elige tu plan» ve aquí cuánto y a dónde pagar el formulario de afiliación. El valor sale de `tarifas_afiliacion` y la
 * cuenta de `cuentas_pago_fedeanco` (la activa): nada va quemado, así FEDEANCO puede cambiarlos sin tocar el código. Después de pagar adjunta el soporte (va a
 * `solicitudes_afiliacion_soporte`); el equipo lo aprueba o lo rechaza (con un motivo) en `/admin/afiliaciones`. Con el soporte enviado ya no se vuelve a los planes: se revisa la verificación y, aprobado, sigue a llenar sus datos.
 */
export default async function PaginaAfiliarme({ searchParams }: { searchParams: Promise<{ volver?: string }> }) {
  const { volver } = await searchParams;
  const user = await obtenerUsuario();
  const supabase = await crearClienteServidor();
  // Quien ya tiene finca llega desde la app (por ejemplo, al registrar un nacimiento): vuelve allí, no a los planes.
  const { count: fincas } = await supabase.from("finca_miembros").select("finca_id", { count: "exact", head: true }).eq("user_id", user.id);
  const tieneFinca = (fincas ?? 0) > 0;
  const [{ data: tarifa }, { data: cuenta }, { data: soportes }] = await Promise.all([
    supabase.from("tarifas_afiliacion").select("afiliacion").eq("categoria", CATEGORIA_FORMULARIO).maybeSingle(),
    supabase.from("cuentas_pago_fedeanco").select("banco, tipo_cuenta, numero_cuenta, titular").eq("concepto", "afiliacion").eq("activa", true).maybeSingle(),
    supabase.from("solicitudes_afiliacion_soporte").select("estado, motivo_rechazo").eq("user_id", user.id).order("created_at", { ascending: false }).limit(20),
  ]);
  const soporte = estadoSoporte(soportes);
  const cambio = await pesosPorDolar();
  // Aprobado: sigue a llenar sus datos. En revisión: no se vuelve a cobrar ni a ofrecer planes. Sin envíos o rechazado: paga y adjunta.
  if (soporte?.estado === "aprobado") redirect("/onboarding/afiliarme/datos");
  const enRevision = soporte?.estado === "enviado";
  return (
    <PantallaAuth
      titulo="Afiliarme a FEDEANCO"
      subtitulo={
        enRevision
          ? "Tu pago está en revisión. No tienes que pagar de nuevo."
          : "Paga el formulario de afiliación por transferencia bancaria. Si prefieres, también puedes empezar con un plan y afiliarte después."
      }
    >
      <BeneficioAfiliado sinAfiliarse={planPorId("hacienda").mensual} afiliado={PRECIO_AFILIADO_FEDEANCO} cambio={cambio} />
      {enRevision ? (
        <>
          <Aviso tipo="exito">Recibimos tu soporte de pago. El equipo lo verifica; cuando lo apruebe, toca el botón de abajo para seguir con tus datos.</Aviso>
          <RevisarSoporteAprobado />
        </>
      ) : (
        <>
          {soporte ? <Aviso tipo="atencion">El equipo no pudo verificar tu soporte{soporte.motivo ? `: ${soporte.motivo}` : ""}. Adjunta uno nuevo.</Aviso> : null}
          <PagoTransferencia titulo="Formulario de afiliación a FEDEANCO" monto={tarifa ? pesos(tarifa.afiliacion) : null} cuenta={cuenta} referencia="Afiliación FEDEANCO" />
          <FormComprobante reenvio={Boolean(soporte)} enviar={enviarSoporteAfiliacion} textos={{ adjuntar: "Adjuntar soporte de pago", enviar: "Enviar soporte" }} />
          {tieneFinca ? null : <EnlaceBoton href="/onboarding/plan" variante="secundario">Volver a los planes</EnlaceBoton>}
        </>
      )}
      {tieneFinca ? (
        <EnlaceBoton href={destinoSeguro(volver, "/")} variante="secundario">
          Volver
        </EnlaceBoton>
      ) : (
        <RecuadroTarjetas compacto>
          <TarjetaSalir />
        </RecuadroTarjetas>
      )}
    </PantallaAuth>
  );
}
