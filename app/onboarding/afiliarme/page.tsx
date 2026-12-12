import type { Metadata } from "next";
import { EnlaceBoton } from "@/components/Boton";
import { PagoTransferencia } from "@/components/PagoTransferencia";
import { PantallaAuth } from "@/components/PantallaAuth";
import { pesos } from "@/lib/planes";
import { crearClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Afiliarme a FEDEANCO" };

/** Nombre de la fila del formulario en `tarifas_afiliacion`. */
const CATEGORIA_FORMULARIO = "FORMULARIO DE AFILIACION";

/**
 * Quien eligió «Afiliarme a FEDEANCO» en «Elige tu plan» ve aquí cuánto y a dónde pagar el formulario de afiliación. El valor sale de `tarifas_afiliacion` y la
 * cuenta de `cuentas_pago_fedeanco` (la activa): nada va quemado, así FEDEANCO puede cambiarlos sin tocar el código. Todavía no recibe el comprobante: el equipo
 * aún no define cómo se aprueba a quien no está en terceros.
 */
export default async function PaginaAfiliarme() {
  const supabase = await crearClienteServidor();
  const [{ data: tarifa }, { data: cuenta }] = await Promise.all([
    supabase.from("tarifas_afiliacion").select("afiliacion").eq("categoria", CATEGORIA_FORMULARIO).maybeSingle(),
    supabase.from("cuentas_pago_fedeanco").select("banco, tipo_cuenta, numero_cuenta, titular").eq("concepto", "afiliacion").eq("activa", true).maybeSingle(),
  ]);
  return (
    <PantallaAuth titulo="Afiliarme a FEDEANCO" subtitulo="Paga el formulario de afiliación por transferencia bancaria. Si prefieres, también puedes empezar con un plan y afiliarte después.">
      <PagoTransferencia titulo="Formulario de afiliación a FEDEANCO" monto={tarifa ? pesos(tarifa.afiliacion) : null} cuenta={cuenta} referencia="Afiliación FEDEANCO" />
      <EnlaceBoton href="/onboarding/plan" variante="secundario">Volver a los planes</EnlaceBoton>
    </PantallaAuth>
  );
}
