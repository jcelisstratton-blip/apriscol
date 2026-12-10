import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FormTraerAnimales } from "@/components/FormTraerAnimales";
import { PantallaAuth } from "@/components/PantallaAuth";
import { obtenerContexto } from "@/lib/contexto";
import { puedeGestionar } from "@/lib/permisos";
import { crearClienteServidor } from "@/lib/supabase/server";
import { finalizarTraerAnimales } from "@/app/(app)/libro/actions";

export const metadata: Metadata = { title: "Tus animales" };

/**
 * Último paso de la afiliación a FEDEANCO: documento + microchip para traer tus animales del registro genealógico, una sola vez. Solo se llega con la
 * afiliación aprobada (correo verificado y pago confirmado por el equipo); la base lo exige también. Sin afiliación, esta pantalla no existe.
 */
export default async function PaginaTraerAnimales() {
  const { perfil, rol, finca } = await obtenerContexto();
  if (perfil?.libro_resuelto_en || !puedeGestionar(rol)) redirect("/");
  const supabase = await crearClienteServidor();
  const { data: afiliacion } = await supabase.from("afiliaciones_federacion").select("estado, finca_id").maybeSingle();
  if (!afiliacion) redirect("/");
  if (afiliacion.estado !== "aprobada" || afiliacion.finca_id !== finca.id) redirect("/onboarding/afiliacion");

  return (
    <PantallaAuth
      titulo="Trae tus animales"
      subtitulo="Tu afiliación está aprobada. Con tu documento y el microchip de uno de tus animales confirmamos que son tuyos y los traemos a tu finca una sola vez, con su pedigrí y sus padres."
    >
      <FormTraerAnimales alFinalizar={finalizarTraerAnimales} />
    </PantallaAuth>
  );
}
