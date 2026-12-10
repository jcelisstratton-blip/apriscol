import type { Metadata } from "next";
import { EnlaceBoton } from "@/components/Boton";
import { PagoNequi } from "@/components/PagoNequi";
import { PantallaAuth } from "@/components/PantallaAuth";
import { AFILIACION_MANUAL } from "@/lib/afiliacion";
import { pesos } from "@/lib/planes";

export const metadata: Metadata = { title: "Afiliarme a FEDEANCO" };

/**
 * Quien eligió «Afiliarme a FEDEANCO» en «Elige tu plan» sin que su correo esté en terceros ve aquí cuánto y a dónde pagar. Valores PROVISIONALES
 * (`AFILIACION_MANUAL`); todavía no recibe el comprobante: el equipo aún no define cómo se aprueba a quien no está en terceros.
 */
export default async function PaginaAfiliarme({ searchParams }: { searchParams: Promise<{ volver?: string }> }) {
  const { volver } = await searchParams;
  // Quien llega desde un nacimiento (con su finca) vuelve a él; solo rutas internas.
  const destino = volver && /^\/(?!\/)[\w\-/]*$/.test(volver) ? volver : null;
  return (
    <PantallaAuth titulo="Afiliarme a FEDEANCO" subtitulo="Paga tu afiliación por Nequi. Si prefieres, también puedes empezar con un plan y afiliarte después.">
      <PagoNequi titulo="Afiliación a FEDEANCO" monto={pesos(AFILIACION_MANUAL.pesos)} pesos={null} nequi={{ numero: AFILIACION_MANUAL.nequi, titular: "" }} referencia="Afiliación FEDEANCO" />
      <EnlaceBoton href={destino ?? "/onboarding/plan"} variante="secundario">{destino ? "Volver" : "Volver a los planes"}</EnlaceBoton>
    </PantallaAuth>
  );
}
