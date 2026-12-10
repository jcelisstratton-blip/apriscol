import type { Metadata } from "next";
import { Sprout, Wheat, Crown, Landmark, Handshake } from "lucide-react";
import { PantallaAuth } from "@/components/PantallaAuth";
import { RecuadroTarjetas, TarjetaOpcion } from "@/components/TarjetaOpcion";
import { escena } from "@/lib/escenas";
import { PLANES, usd } from "@/lib/planes";
import type { PlanId } from "@/lib/tipos";

export const metadata: Metadata = { title: "Elige tu plan" };

const ESCENA_PLAN: Record<PlanId, ReturnType<typeof escena>> = {
  cria: escena(Sprout, "oliva"),
  hato: escena(Wheat, "ambar"),
  profesional: escena(Crown, "ocre"),
  hacienda: escena(Landmark, "musgo"),
};

/**
 * Quien se registró con un correo que no es de un afiliado a FEDEANCO elige aquí el plan que quiere usar, antes de crear su finca. La finca siempre arranca en el
 * plan Cría; si elige uno superior, al crearla la app lo lleva a pedirlo (solo hacia adelante, con el pago por Nequi). Cualquier plan se puede cambiar después.
 */
export default function PaginaElegirPlan() {
  return (
    <PantallaAuth titulo="Elige tu plan" subtitulo="Se cobra por los servicios que usas, nunca por número de animales. Puedes cambiar de plan cuando quieras.">
      <RecuadroTarjetas compacto>
        <div className="grid grid-cols-1 gap-2.5">
          {PLANES.map((p) => (
            <TarjetaOpcion
              key={p.id}
              tamano="normal"
              destacada={Boolean(p.recomendado)}
              escena={ESCENA_PLAN[p.id]}
              titulo={p.nombre}
              detalle={p.para}
              dato={`${usd(p.mensual)} al mes`}
              href={`/onboarding?plan=${p.id}`}
            />
          ))}
        </div>
      </RecuadroTarjetas>
      <RecuadroTarjetas compacto>
        <TarjetaOpcion tamano="normal" escena={escena(Handshake, "arcilla")} titulo="Afiliarme a FEDEANCO" detalle="Si eres afiliado a la federación, paga tu afiliación y trae tus animales." href="/onboarding/afiliarme" />
      </RecuadroTarjetas>
    </PantallaAuth>
  );
}
