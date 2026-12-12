import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Handshake } from "lucide-react";
import { PantallaAuth } from "@/components/PantallaAuth";
import { TarjetaSalir } from "@/components/TarjetaSalir";
import { Planes } from "@/components/presentacion/Planes";
import { RecuadroTarjetas, TarjetaOpcion } from "@/components/TarjetaOpcion";
import { escena } from "@/lib/escenas";
import { pesosPorDolar } from "@/lib/pago-manual";
import { crearClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Elige tu plan" };

/**
 * Quien se registró con un correo que no es de un afiliado a FEDEANCO elige aquí el plan que quiere usar, antes de crear su finca. La finca siempre arranca en el
 * plan Cría; si elige uno superior, al crearla la app lo lleva a pedirlo (solo hacia adelante, con el pago por Nequi). Cualquier plan se puede cambiar después.
 * Los planes se ven igual que en la pantalla de entrada (mismo componente `Planes`): precio en dólares y pesos, funciones y botón «Elegir».
 */
export default async function PaginaElegirPlan() {
  const cambio = await pesosPorDolar();
  // El afiliado nuevo con sus datos completos no elige plan: entra directo a la app.
  const supabase = await crearClienteServidor();
  const { data } = await supabase.rpc("mis_datos_afiliado_nuevo");
  if ((data as { inventario?: unknown } | null)?.inventario) redirect("/onboarding/afiliarme/entrar");
  return (
    <PantallaAuth ancho titulo="Elige tu plan" subtitulo="Se cobra por los servicios que usas, nunca por número de animales. Puedes cambiar de plan cuando quieras.">
      <Planes hrefCrear="/onboarding" prefijoPlan="/onboarding?plan=" cambio={cambio} conPeriodo={false} />
      <div className="lg:max-w-2xl">
        <RecuadroTarjetas compacto>
          <div className="grid grid-cols-1 gap-2.5 min-[640px]:grid-cols-2">
            <TarjetaOpcion tamano="normal" escena={escena(Handshake, "arcilla")} titulo="Afiliarme a FEDEANCO" detalle="Si eres afiliado a la federación, paga tu afiliación y trae tus animales." href="/onboarding/afiliarme" />
            <TarjetaSalir />
          </div>
        </RecuadroTarjetas>
      </div>
    </PantallaAuth>
  );
}
