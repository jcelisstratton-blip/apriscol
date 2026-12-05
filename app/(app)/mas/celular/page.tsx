import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Encabezado } from "@/components/Encabezado";
import { FormCelular } from "@/components/FormCelular";
import { Tarjeta } from "@/components/Tarjeta";
import { obtenerContexto } from "@/lib/contexto";
import { celularLegible } from "@/lib/asistente/crm";

export const metadata: Metadata = { title: "Mi celular" };

/** El celular de la cuenta: con él el asistente de atención reconoce a quien ya tiene plan y no le vuelve a pedir datos. */
export default async function PaginaCelular() {
  const { perfil } = await obtenerContexto();
  const actual = perfil?.telefono ? celularLegible(perfil.telefono) : "";

  return (
    <>
      <Link href="/mas" className="-ml-2 mt-3 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-[0.9375rem] font-semibold text-musgo lg:hidden">
        <ChevronLeft className="size-5" strokeWidth={2} /> Más
      </Link>
      <Encabezado titulo="Mi celular" subtitulo="Para reconocerte cuando nos escribas" />
      <div className="lg:max-w-xl">
        <Tarjeta>
          <div className="space-y-4">
            <p className="text-[0.9375rem] text-humo">
              Cuando escribas al asistente de Apriscol con este número, te reconoce como cliente y no te vuelve a pedir datos. El equipo también lo usa para
              avisarte sobre tu plan.
            </p>
            <FormCelular actual={actual} />
          </div>
        </Tarjeta>
      </div>
    </>
  );
}
