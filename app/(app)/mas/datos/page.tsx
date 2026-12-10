import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { AyudaModulo } from "@/components/AyudaModulo";
import { Encabezado } from "@/components/Encabezado";
import { FormMisDatos } from "@/components/FormMisDatos";
import { Tarjeta } from "@/components/Tarjeta";
import { AYUDA_PANTALLA } from "@/lib/ayuda-pantallas";
import { celularLegible } from "@/lib/asistente/crm";
import { obtenerContexto } from "@/lib/contexto";

export const metadata: Metadata = { title: "Mis datos" };

/** Los datos personales de la cuenta (no de la finca): nombre, celular, dirección, ubicación y profesión. */
export default async function PaginaMisDatos() {
  const { perfil } = await obtenerContexto();
  return (
    <>
      <Link href="/mas" className="-ml-2 mt-3 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-[0.9375rem] font-semibold text-musgo lg:hidden">
        <ChevronLeft className="size-5" strokeWidth={2} /> Más
      </Link>
      <Encabezado titulo="Mis datos" subtitulo="Tus datos personales, no los de la finca" />
      <AyudaModulo ayuda={AYUDA_PANTALLA["/mas/datos"]} />
      <div className="lg:max-w-xl">
        <Tarjeta>
          <FormMisDatos
            inicial={{
              nombre: perfil?.nombre ?? "",
              telefono: perfil?.telefono ? celularLegible(perfil.telefono) : "",
              direccion: perfil?.direccion ?? "",
              departamento: perfil?.departamento ?? "",
              municipio: perfil?.municipio ?? "",
              profesion: perfil?.profesion ?? "",
            }}
          />
        </Tarjeta>
      </div>
    </>
  );
}
