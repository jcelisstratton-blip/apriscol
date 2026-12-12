import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CalendarDays, MapPin } from "lucide-react";
import { Encabezado } from "@/components/Encabezado";
import { EstadoVacio } from "@/components/EstadoVacio";
import { EtiquetaNuevo } from "@/components/EtiquetaNuevo";
import { Insignia } from "@/components/Insignia";
import { RespuestaEvento } from "@/components/RespuestaEvento";
import { Tarjeta } from "@/components/Tarjeta";
import { obtenerContexto } from "@/lib/contexto";
import { FEDERACION } from "@/lib/federacion";
import { formatoFecha } from "@/lib/fechas";
import { urlsFotos } from "@/lib/fotos";
import { crearClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Eventos" };

/** Eventos que publica FEDEANCO para sus afiliados. Aquí solo se consultan y se responde si la persona se inscribe. */
export default async function PaginaEventos() {
  await obtenerContexto();
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("eventos_federacion");
  if (error) throw new Error(error.message);
  if (!data?.afiliado) redirect("/");
  const eventos = data.eventos;
  const imagenes = await urlsFotos(supabase, "eventos-imagenes", eventos.map((e) => e.imagen_ruta));

  return (
    <>
      <Encabezado titulo="Eventos" subtitulo={`Lo que convoca ${FEDERACION}`} />
      {eventos.length === 0 ? (
        <EstadoVacio icono={<CalendarDays />} titulo="Todavía no hay eventos" descripcion={`Cuando ${FEDERACION} publique uno, aparecerá aquí.`} />
      ) : (
        <div className="space-y-3.5 lg:max-w-2xl">
          <p className="text-sm text-humo">Responde cada evento con «Inscribirme» o «No me interesa»; puedes cambiar tu respuesta hasta el día del evento.</p>
          {eventos.map((e) => (
            <Tarjeta key={e.id}>
              <div className="space-y-3">
                {e.imagen_ruta && imagenes.get(e.imagen_ruta) ? (
                  // eslint-disable-next-line @next/next/no-img-element -- URL firmada de corta vida
                  <img src={imagenes.get(e.imagen_ruta)} alt="" className="max-h-64 w-full rounded-2xl object-cover" />
                ) : null}
                <div>
                  <h2 className="font-display text-xl font-semibold [overflow-wrap:anywhere]">
                    {e.nombre}
                    {!e.decision && !e.pasado ? <EtiquetaNuevo /> : null}
                  </h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-humo">
                    {e.fecha ? (
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="size-3.5 shrink-0" strokeWidth={1.75} /> {formatoFecha(e.fecha, { day: "numeric", month: "long", year: "numeric" })}
                      </span>
                    ) : null}
                    {e.lugar ? (
                      <span className="inline-flex min-w-0 items-center gap-1 [overflow-wrap:anywhere]">
                        <MapPin className="size-3.5 shrink-0" strokeWidth={1.75} /> {e.lugar}
                      </span>
                    ) : null}
                  </p>
                </div>
                {e.descripcion ? <p className="whitespace-pre-line text-[0.9375rem] leading-relaxed [overflow-wrap:anywhere]">{e.descripcion}</p> : null}
                {e.decision || e.pasado ? (
                  <div className="flex flex-wrap gap-2">
                    {e.decision ? <Insignia tono={e.decision === "inscrito" ? "ok" : "neutro"}>{e.decision === "inscrito" ? "Inscrito" : "No te interesa"}</Insignia> : null}
                    {e.pasado ? <Insignia>Ya pasó</Insignia> : null}
                  </div>
                ) : null}
                {e.pasado ? null : <RespuestaEvento eventoId={e.id} decision={e.decision} />}
              </div>
            </Tarjeta>
          ))}
        </div>
      )}
    </>
  );
}
