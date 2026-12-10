import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Boton, EnlaceBoton } from "@/components/Boton";
import { FormTraerAnimales } from "@/components/FormTraerAnimales";
import { PantallaAuth } from "@/components/PantallaAuth";
import { obtenerContexto } from "@/lib/contexto";
import { puedeGestionar } from "@/lib/permisos";
import { PRECIO_AFILIADO_FEDEANCO, usd } from "@/lib/planes";
import { finalizarTraerAnimales } from "@/app/(app)/libro/actions";

export const metadata: Metadata = { title: "Tus animales" };

/** Paso único tras crear la cuenta: ¿eres afiliado a FEDEANCO? Si lo eres, se verifica con documento y microchip y se traen tus animales del registro genealógico. */
export default async function PaginaTraerAnimales({ searchParams }: { searchParams: Promise<{ afiliado?: string }> }) {
  const { perfil, rol } = await obtenerContexto();
  if (perfil?.libro_resuelto_en || !puedeGestionar(rol)) redirect("/");
  const { afiliado } = await searchParams;

  if (afiliado !== "si") {
    return (
      <PantallaAuth
        titulo="¿Eres afiliado a FEDEANCO?"
        subtitulo={`Si lo eres, verificamos tu afiliación, traemos tus animales del registro genealógico y tu finca queda con la tarifa de afiliado: ${usd(PRECIO_AFILIADO_FEDEANCO)} al mes con todo incluido.`}
      >
        <div className="space-y-3">
          <EnlaceBoton href="/onboarding/animales?afiliado=si">Sí, soy afiliado</EnlaceBoton>
          <form action={finalizarTraerAnimales}>
            <Boton type="submit" variante="secundario">
              No, elegiré un plan
            </Boton>
          </form>
        </div>
      </PantallaAuth>
    );
  }

  return (
    <PantallaAuth
      titulo="Verifica tu afiliación"
      subtitulo="Con tu documento y el microchip de uno de tus animales confirmamos que estás en el registro genealógico y los traemos a tu finca una sola vez, con su pedigrí y sus padres."
    >
      <FormTraerAnimales alFinalizar={finalizarTraerAnimales} />
    </PantallaAuth>
  );
}
