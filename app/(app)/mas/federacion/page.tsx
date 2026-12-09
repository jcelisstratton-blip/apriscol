import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Insignia } from "@/components/Insignia";
import { Tarjeta } from "@/components/Tarjeta";
import { Encabezado } from "@/components/Encabezado";
import { obtenerContexto } from "@/lib/contexto";
import { FEDERACION, FINALIDAD_FEDERACION, infoEstado } from "@/lib/federacion";
import { crearClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: `Registro con ${FEDERACION}` };

const MAXIMO_LISTA = 50;

/**
 * Registro con la federación: aquí se ve cómo funciona y en qué va la solicitud de cada animal. Los animales se piden uno a uno desde su ficha. Hasta que
 * un empleado de la federación apruebe un animal, la federación no ve nada de él.
 */
export default async function PaginaFederacion() {
  const { finca } = await obtenerContexto();
  const supabase = await crearClienteServidor();

  const { data: filas } = await supabase
    .from("solicitudes_registro_federacion")
    .select("animal_id, estado, solicitado_en")
    .eq("finca_id", finca.id)
    .eq("federacion", FEDERACION)
    .order("solicitado_en", { ascending: false })
    .limit(MAXIMO_LISTA + 1);
  const solicitudes = (filas ?? []).slice(0, MAXIMO_LISTA);
  const hayMas = (filas ?? []).length > MAXIMO_LISTA;

  const ids = solicitudes.map((s) => s.animal_id);
  const { data: animales } = ids.length ? await supabase.from("animales").select("id, numero_arete, nombre").in("id", ids) : { data: [] };
  const porId = new Map((animales ?? []).map((a) => [a.id, a]));

  return (
    <>
      <Link href="/mas" className="-ml-2 mt-3 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-[0.9375rem] font-semibold text-musgo lg:hidden">
        <ChevronLeft className="size-5" strokeWidth={2} /> Más
      </Link>
      <Encabezado titulo={`Registro con ${FEDERACION}`} subtitulo="Animal por animal, con visita de la federación" />
      <div className="space-y-3.5 lg:max-w-2xl">
        <Tarjeta titulo="Cómo funciona">
          <ol className="list-decimal space-y-1.5 pl-5 text-[0.9375rem] leading-relaxed">
            <li>Solo para animales nuevos (nacimientos y altas individuales): los que ya están en el libro genealógico de {FEDERACION} no lo necesitan. Abre la ficha de un animal y pulsa «Solicitar registro con {FEDERACION}». Pedirlo no comparte nada.</li>
            <li>Un empleado de {FEDERACION} visita la finca y revisa si el animal cumple las condiciones.</li>
            <li>Si cumple, le implanta el chip y emite su registro genealógico: desde ahí {FEDERACION} ve su trazabilidad, para {FINALIDAD_FEDERACION.toLowerCase()}.</li>
            <li>Si no cumple, queda con observaciones y no se comparte. Cuando las resuelvas, pides una nueva revisión.</li>
          </ol>
          <p className="mt-2.5 text-[0.9375rem] leading-relaxed">La aprobación es definitiva: no se retira. Tus gastos, ventas, costos y nómina nunca se comparten. Solo el propietario y el administrador pueden pedir el registro.</p>
        </Tarjeta>

        <Tarjeta titulo="Tus animales solicitados">
          {solicitudes.length === 0 ? (
            <p className="text-[0.9375rem] text-humo">Ninguno todavía. Para pedir el registro de un animal, abre su ficha y busca «Registro con {FEDERACION}».</p>
          ) : (
            <div className="space-y-2">
              <ul className="divide-y divide-arena">
                {solicitudes.map((s) => {
                  const a = porId.get(s.animal_id);
                  const info = infoEstado(s.estado);
                  return (
                    <li key={s.animal_id}>
                      <Link href={`/hato/${s.animal_id}#federacion`} className="flex min-h-11 items-center justify-between gap-3 py-2 text-[0.9375rem] font-medium text-musgo">
                        <span className="min-w-0 [overflow-wrap:anywhere]">{a ? (a.nombre ? `${a.numero_arete} · ${a.nombre}` : a.numero_arete) : "Animal"}</span>
                        <Insignia tono={info.tono}>{info.etiqueta}</Insignia>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {hayMas ? <p className="text-sm text-humo">Mostrando {MAXIMO_LISTA}; los más recientes primero.</p> : null}
            </div>
          )}
        </Tarjeta>
      </div>
    </>
  );
}
