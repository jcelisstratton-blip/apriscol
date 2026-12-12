import type { Metadata } from "next";
import { Handshake } from "lucide-react";
import { Aviso } from "@/components/Aviso";
import { EnlaceBoton } from "@/components/Boton";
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
  // El afiliado nuevo llega aquí al terminar sus datos: ve el prefijo que se le asignó y puede volver al paso anterior.
  const supabase = await crearClienteServidor();
  const { data } = await supabase.rpc("mis_datos_afiliado_nuevo");
  const afiliado = data as { criadero?: { prefijo?: string | null } | null; inventario?: unknown } | null;
  return (
    <PantallaAuth ancho titulo="Elige tu plan" subtitulo="Se cobra por los servicios que usas, nunca por número de animales. Puedes cambiar de plan cuando quieras.">
      {afiliado?.criadero?.prefijo ? (
        <Aviso tipo="exito">
          El prefijo de tu criadero es <span className="font-semibold">{afiliado.criadero.prefijo}</span>.
        </Aviso>
      ) : null}
      <Planes hrefCrear="/onboarding" prefijoPlan="/onboarding?plan=" cambio={cambio} conPeriodo={false} />
      <div className="space-y-3 lg:max-w-2xl">
        <RecuadroTarjetas compacto>
          <div className="grid grid-cols-1 gap-2.5 min-[640px]:grid-cols-2">
            <TarjetaOpcion tamano="normal" escena={escena(Handshake, "arcilla")} titulo="Afiliarme a FEDEANCO" detalle="Si eres afiliado a la federación, paga tu afiliación y trae tus animales." href="/onboarding/afiliarme" />
            <TarjetaSalir />
          </div>
        </RecuadroTarjetas>
        {afiliado?.inventario ? (
          <EnlaceBoton href="/onboarding/afiliarme/datos?paso=inventario" variante="secundario">
            Volver
          </EnlaceBoton>
        ) : null}
      </div>
    </PantallaAuth>
  );
}
