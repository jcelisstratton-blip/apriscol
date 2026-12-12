import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { DatosSoloLectura } from "@/components/DatosSoloLectura";
import { Encabezado } from "@/components/Encabezado";
import { FormFinca } from "@/components/FormFinca";
import { obtenerContexto } from "@/lib/contexto";
import { aplicarDatosFederacion, opcionesPrefijo } from "@/lib/datos-federacion";
import { puedeGestionar } from "@/lib/permisos";
import { crearClienteServidor } from "@/lib/supabase/server";
import type { Especie } from "@/lib/tipos";
import { FormVincularFederacion } from "@/components/FormVincularFederacion";
import { Tarjeta } from "@/components/Tarjeta";
import { AyudaModulo } from "@/components/AyudaModulo";
import { AYUDA_PANTALLA } from "@/lib/ayuda-pantallas";

export const metadata: Metadata = { title: "Datos de la finca" };

const fechaLarga = (f: string | null | undefined) => (f ? new Date(`${f.slice(0, 10)}T12:00:00`).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" }) : null);

export default async function PaginaEditarFinca() {
  const { finca: guardada, rol, perfil, user } = await obtenerContexto();
  if (!puedeGestionar(rol)) redirect("/mas");
  // Si FEDEANCO tiene el criadero de esta persona (tabla `prefijos`) y aquí faltan datos, se traen y se guardan; después se pueden modificar.
  const supabase = await crearClienteServidor();
  const federacion = await aplicarDatosFederacion(supabase, user.id, guardada, perfil);
  const finca = { ...guardada, ...federacion.finca };
  // Los prefijos que FEDEANCO tiene del afiliado (el del libro genealógico primero) se eligen en el formulario; la fecha de asignación solo se muestra.
  const prefijos = opcionesPrefijo(federacion.datos);
  const asignado = federacion.datos?.prefijos.find((x) => x.asignado);
  // El afiliado nuevo (entró pagando su afiliación) tiene el prefijo que se le asignó al enviar sus datos.
  const { data: nuevo } = federacion.datos ? { data: null } : await supabase.rpc("mis_datos_afiliado_nuevo");
  const prefijoNuevo = (nuevo as { criadero?: { prefijo?: string | null } | null } | null)?.criadero?.prefijo;

  // Las especies con animales registrados no se pueden quitar de la finca.
  const enUso: Especie[] = [];
  for (const especie of finca.especies) {
    const { count } = await supabase.from("animales").select("id", { count: "exact", head: true }).eq("finca_id", finca.id).eq("especie", especie).is("deleted_at", null);
    if ((count ?? 0) > 0) enUso.push(especie);
  }

  return (
    <>
      <Link href="/mas" className="-ml-2 mt-3 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-[0.9375rem] font-semibold text-musgo">
        <ChevronLeft className="size-5" strokeWidth={2} /> Más
      </Link>
      <Encabezado titulo="Datos de la finca" subtitulo={finca.nombre} />
      <AyudaModulo ayuda={AYUDA_PANTALLA["/mas/finca"]} />
      <div className="space-y-5 lg:max-w-xl">
        {asignado ? (
          <DatosSoloLectura
            titulo="Tu prefijo en FEDEANCO"
            filas={[
              { etiqueta: "Prefijo asignado", valor: asignado.prefijo },
              { etiqueta: "Fecha de asignación del prefijo", valor: fechaLarga(asignado.fecha_asignacion) },
            ]}
            nota="Estos datos los maneja la federación: aquí solo se muestran."
          />
        ) : null}
        {prefijoNuevo ? <DatosSoloLectura titulo="Tu prefijo" filas={[{ etiqueta: "Prefijo asignado", valor: prefijoNuevo }]} nota="Se asignó al registrar tu criadero." /> : null}
        {!federacion.datos && !nuevo ? (
          <Tarjeta>
            <h2 className="mb-2 text-base font-semibold">¿Eres afiliado a FEDEANCO?</h2>
            <FormVincularFederacion />
          </Tarjeta>
        ) : null}
        <FormFinca
          finca={{ id: finca.id, nombre: finca.nombre, departamento: finca.departamento, municipio: finca.municipio, vereda: finca.vereda, proposito: finca.proposito, moneda: finca.moneda, especies: finca.especies, logo_path: finca.logo_path, prefijo: finca.prefijo }}
          especiesEnUso={enUso}
          prefijos={prefijos}
        />
      </div>
    </>
  );
}
