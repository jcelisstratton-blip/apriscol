import type { Metadata } from "next";
import { Aviso } from "@/components/Aviso";
import { EnlaceBoton } from "@/components/Boton";
import { FormComprobante } from "@/components/FormComprobante";
import { PagoTransferencia } from "@/components/PagoTransferencia";
import { PantallaAuth } from "@/components/PantallaAuth";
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
  const [{ data: tarifa }, { data: cuenta }, { count: enviados }] = await Promise.all([
    supabase.from("tarifas_afiliacion").select("afiliacion").eq("categoria", CATEGORIA_FORMULARIO).maybeSingle(),
    supabase.from("cuentas_pago_fedeanco").select("banco, tipo_cuenta, numero_cuenta, titular").eq("concepto", "afiliacion").eq("activa", true).maybeSingle(),
    supabase.from("solicitudes_afiliacion_soporte").select("*", { count: "exact", head: true }).eq("user_id", user.id),
  ]);
  return (
    <PantallaAuth titulo="Afiliarme a FEDEANCO" subtitulo="Paga el formulario de afiliación por transferencia bancaria. Si prefieres, también puedes empezar con un plan y afiliarte después.">
      <PagoTransferencia titulo="Formulario de afiliación a FEDEANCO" monto={tarifa ? pesos(tarifa.afiliacion) : null} cuenta={cuenta} referencia="Afiliación FEDEANCO" />
      {(enviados ?? 0) > 0 ? (
        <Aviso tipo="exito">Recibimos tu soporte de pago. El equipo lo revisa y te avisa; no tienes que hacer nada más por ahora.</Aviso>
      ) : (
        <FormComprobante enviar={enviarSoporteAfiliacion} textos={{ adjuntar: "Adjuntar soporte de pago", enviar: "Enviar soporte" }} />
      )}
      <EnlaceBoton href="/onboarding/plan" variante="secundario">Volver a los planes</EnlaceBoton>
    </PantallaAuth>
  );
}
