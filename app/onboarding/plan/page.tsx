import type { Metadata } from "next";
import { Handshake } from "lucide-react";
import { PantallaAuth } from "@/components/PantallaAuth";
import { Planes } from "@/components/presentacion/Planes";
import { RecuadroTarjetas, TarjetaOpcion } from "@/components/TarjetaOpcion";
import { escena } from "@/lib/escenas";
import { cerrarSesion } from "@/app/login/actions";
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
  // Usuario nuevo = su correo no está en `terceros`. Aún no eligió plan ni tiene finca, así que «Volver» lo regresa al login (cerrando la sesión que acaba de abrir al registrarse).
  const supabase = await crearClienteServidor();
  const { data: esDelListado } = await supabase.rpc("mi_correo_esta_en_terceros");
  const esNuevo = esDelListado === false;
  return (
    <PantallaAuth ancho titulo="Elige tu plan" subtitulo="Se cobra por los servicios que usas, nunca por número de animales. Puedes cambiar de plan cuando quieras.">
      <Planes hrefCrear="/onboarding" hrefPlan={(id) => `/onboarding?plan=${id}`} cambio={cambio} conPeriodo={false} />
      <div className="lg:max-w-md">
        <RecuadroTarjetas compacto>
          <TarjetaOpcion tamano="normal" escena={escena(Handshake, "arcilla")} titulo="Afiliarme a FEDEANCO" detalle="Si eres afiliado a la federación, paga tu afiliación y trae tus animales." href="/onboarding/afiliarme" />
        </RecuadroTarjetas>
      </div>
      {esNuevo ? (
        <form action={cerrarSesion} className="text-center">
          <button type="submit" className="min-h-11 px-4 text-[0.9375rem] font-semibold text-musgo">
            Volver
          </button>
        </form>
      ) : null}
    </PantallaAuth>
  );
}
