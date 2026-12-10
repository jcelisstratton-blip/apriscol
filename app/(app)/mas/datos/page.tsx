import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { AyudaModulo } from "@/components/AyudaModulo";
import { DatosSoloLectura } from "@/components/DatosSoloLectura";
import { Encabezado } from "@/components/Encabezado";
import { FormMisDatos } from "@/components/FormMisDatos";
import { FormVincularFederacion } from "@/components/FormVincularFederacion";
import { puedeGestionar } from "@/lib/permisos";
import { Tarjeta } from "@/components/Tarjeta";
import { AYUDA_PANTALLA } from "@/lib/ayuda-pantallas";
import { celularLegible } from "@/lib/asistente/crm";
import { obtenerContexto } from "@/lib/contexto";
import { aplicarDatosFederacion } from "@/lib/datos-federacion";
import { crearClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Mis datos" };

const fechaLarga = (f: string | null | undefined) => (f ? new Date(`${f.slice(0, 10)}T12:00:00`).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" }) : null);

/** Los datos personales de la cuenta (no de la finca): nombre, celular, dirección, ubicación y profesión. */
export default async function PaginaMisDatos() {
  const { perfil, finca, user, rol } = await obtenerContexto();
  // Si FEDEANCO tiene datos de esta persona (tabla `terceros`) y aquí faltan, se traen y se guardan; después se pueden modificar.
  const supabase = await crearClienteServidor();
  const federacion = await aplicarDatosFederacion(supabase, user.id, finca, perfil);
  const p = { ...perfil, ...federacion.persona };
  return (
    <>
      <Link href="/mas" className="-ml-2 mt-3 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-[0.9375rem] font-semibold text-musgo lg:hidden">
        <ChevronLeft className="size-5" strokeWidth={2} /> Más
      </Link>
      <Encabezado titulo="Mis datos" subtitulo="Tus datos personales, no los de la finca" />
      <AyudaModulo ayuda={AYUDA_PANTALLA["/mas/datos"]} />
      <div className="lg:max-w-xl">
        {federacion.datos ? (
          <div className="mb-4">
            <DatosSoloLectura
              titulo="Tus datos en FEDEANCO"
              filas={[
                { etiqueta: "Tipo de identificación", valor: federacion.datos.persona.documento_tipo },
                { etiqueta: "Número de identificación", valor: federacion.datos.persona.documento },
                { etiqueta: "Correo", valor: federacion.datos.persona.correo },
                { etiqueta: "Fecha de ingreso a la federación", valor: fechaLarga(federacion.datos.persona.fecha_ingreso) },
              ]}
              nota="Estos datos los maneja la federación: aquí solo se muestran. Si alguno está mal, pídele a FEDEANCO que lo corrija."
            />
          </div>
        ) : puedeGestionar(rol) ? (
          <div className="mb-4">
            <Tarjeta>
              <h2 className="mb-2 text-base font-semibold">¿Eres afiliado a FEDEANCO?</h2>
              <FormVincularFederacion />
            </Tarjeta>
          </div>
        ) : null}
        <Tarjeta>
          <FormMisDatos
            inicial={{
              nombre: p.nombre === "Mi nombre" ? "" : (p.nombre ?? ""),
              telefono: p.telefono ? celularLegible(p.telefono) : "",
              direccion: p.direccion ?? "",
              departamento: p.departamento ?? "",
              municipio: p.municipio ?? "",
              profesion: p.profesion ?? "",
              url: p.url ?? "",
            }}
          />
        </Tarjeta>
      </div>
    </>
  );
}
