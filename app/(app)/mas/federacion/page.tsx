import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { AccionFederacion } from "@/components/AccionFederacion";
import { Aviso } from "@/components/Aviso";
import { Encabezado } from "@/components/Encabezado";
import { Insignia } from "@/components/Insignia";
import { Tarjeta } from "@/components/Tarjeta";
import { obtenerContexto } from "@/lib/contexto";
import { estadoCompartido, FEDERACION, FINALIDAD_FEDERACION, TEXTO_AUTORIZACION } from "@/lib/federacion";
import { formatoFecha } from "@/lib/fechas";
import { puedeGestionar } from "@/lib/permisos";
import { crearClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: `Compartir con ${FEDERACION}` };

const MAXIMO_LISTA = 20;

/**
 * Compartir con la federación: la finca decide si comparte con FEDEANCO todo su hato o solo algunos animales (estos últimos se eligen desde la ficha de
 * cada animal). Hasta que alguien autorice, la federación no ve nada. Solo propietario y administrador cambian esto; los demás miembros lo ven.
 */
export default async function PaginaFederacion() {
  const { finca, rol } = await obtenerContexto();
  const supabase = await crearClienteServidor();
  const puede = puedeGestionar(rol);

  const { data: filas } = await supabase
    .from("autorizaciones_federacion")
    .select("animal_id, federacion, revocado_en, autorizado_en")
    .eq("finca_id", finca.id)
    .eq("federacion", FEDERACION)
    .is("revocado_en", null)
    .limit(1000);
  const vigentes = filas ?? [];
  const estado = estadoCompartido(vigentes);
  const desde = vigentes.find((f) => f.animal_id === null)?.autorizado_en ?? null;

  const idsSueltos = [...estado.animales];
  const { data: animales } = idsSueltos.length
    ? await supabase.from("animales").select("id, numero_arete, nombre").in("id", idsSueltos.slice(0, MAXIMO_LISTA)).order("numero_arete")
    : { data: [] };

  return (
    <>
      <Link href="/mas" className="-ml-2 mt-3 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-[0.9375rem] font-semibold text-musgo lg:hidden">
        <ChevronLeft className="size-5" strokeWidth={2} /> Más
      </Link>
      <Encabezado titulo={`Compartir con ${FEDERACION}`} subtitulo="Tú decides qué se comparte" />
      <div className="space-y-3.5 lg:max-w-2xl">
        <Tarjeta titulo="Cómo funciona">
          <ul className="list-disc space-y-1.5 pl-5 text-[0.9375rem] leading-relaxed">
            <li>Tu finca es tuya: {FEDERACION} no ve nada hasta que tú lo autorices.</li>
            <li>Puedes compartir toda la finca o solo animales concretos, desde la ficha de cada uno. Se usa para {FINALIDAD_FEDERACION.toLowerCase()}.</li>
            <li>Tus gastos, ventas, costos y nómina nunca se comparten.</li>
            <li>Puedes dejar de compartir cuando quieras; queda registrado cuándo autorizaste.</li>
            <li>Solo el propietario y el administrador de la finca pueden cambiarlo.</li>
          </ul>
        </Tarjeta>

        <Tarjeta titulo="Toda la finca" acciones={<Insignia tono={estado.finca ? "ok" : "neutro"}>{estado.finca ? "Compartida" : "No compartida"}</Insignia>}>
          <div className="space-y-3">
            <p className="text-[0.9375rem] leading-relaxed text-humo">{TEXTO_AUTORIZACION}</p>
            {estado.finca && desde ? <p className="text-sm text-humo">Autorizaste el {formatoFecha(desde.slice(0, 10))}.</p> : null}
            {puede ? (
              <AccionFederacion activa={estado.finca} nombre="toda la finca" />
            ) : (
              <Aviso tipo="info">Solo el propietario o el administrador de la finca puede cambiar esto.</Aviso>
            )}
          </div>
        </Tarjeta>

        <Tarjeta titulo="Animales que compartes uno a uno">
          {estado.finca ? (
            <p className="text-[0.9375rem] text-humo">Como compartes toda la finca, todos tus animales ya se comparten.</p>
          ) : idsSueltos.length === 0 ? (
            <p className="text-[0.9375rem] text-humo">Ninguno todavía. Para compartir un animal, abre su ficha y busca «Compartir con {FEDERACION}».</p>
          ) : (
            <div className="space-y-2">
              <ul className="divide-y divide-arena">
                {(animales ?? []).map((a) => (
                  <li key={a.id}>
                    <Link href={`/hato/${a.id}`} className="flex min-h-11 items-center justify-between gap-3 py-2 text-[0.9375rem] font-medium text-musgo">
                      <span className="min-w-0 [overflow-wrap:anywhere]">{a.nombre ? `${a.numero_arete} · ${a.nombre}` : a.numero_arete}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {idsSueltos.length > MAXIMO_LISTA ? <p className="text-sm text-humo">Mostrando {MAXIMO_LISTA} de {idsSueltos.length}.</p> : null}
            </div>
          )}
        </Tarjeta>
      </div>
    </>
  );
}
