import { AccionFederacion } from "@/components/AccionFederacion";
import { Aviso } from "@/components/Aviso";
import { Insignia } from "@/components/Insignia";
import { Tarjeta } from "@/components/Tarjeta";
import { accionPosible, FEDERACION, infoEstado, TEXTO_AUTORIZACION, yaEnLibro } from "@/lib/federacion";
import { formatoFecha } from "@/lib/fechas";
import { puedeGestionar } from "@/lib/permisos";
import type { CtxFicha } from "./contexto";

/**
 * Registro de este animal con la federación (FEDEANCO): el estado de su solicitud, las observaciones de la última visita y, si fue aprobado, su chip y su
 * registro. La pide quien gestiona la finca, y solo en animales activos; los demás miembros ven el estado si ya existe.
 */
export async function TarjetaFederacion({ c }: { c: CtxFicha }) {
  const { id, animal, finca, rol, supabase } = c;
  const gestiona = puedeGestionar(rol);
  // Los animales que ya están en el libro genealógico de la federación le pertenecen: no tienen solicitud.
  if (yaEnLibro(animal.libro_id)) {
    if (!gestiona) return null;
    return (
      <Tarjeta titulo={`Registro con ${FEDERACION}`} id="federacion" acciones={<Insignia tono="ok">Ya registrado</Insignia>}>
        <p className="text-[0.9375rem] leading-relaxed text-humo">Este animal ya está en el libro genealógico de {FEDERACION}: no necesita solicitar registro. La solicitud es solo para animales nuevos.</p>
      </Tarjeta>
    );
  }

  const { data: solicitud } = await supabase
    .from("solicitudes_registro_federacion")
    .select("id, estado, chip, numero_registro, aprobado_en")
    .eq("finca_id", finca.id)
    .eq("animal_id", id)
    .eq("federacion", FEDERACION)
    .maybeSingle();
  if (!solicitud && (!gestiona || animal.estado !== "activo")) return null;

  const estado = solicitud?.estado ?? null;
  const info = estado ? infoEstado(estado) : null;
  const accion = gestiona ? accionPosible(estado) : null;

  const { data: visita } =
    solicitud && estado === "con_observaciones"
      ? await supabase
          .from("visitas_registro_federacion")
          .select("observaciones, visitado_en, verificador")
          .eq("solicitud_id", solicitud.id)
          .eq("resultado", "observaciones")
          .order("visitado_en", { ascending: false })
          .limit(1)
          .maybeSingle()
      : { data: null };

  return (
    <Tarjeta titulo={`Registro con ${FEDERACION}`} id="federacion" acciones={<Insignia tono={info?.tono ?? "neutro"}>{info?.etiqueta ?? "Sin solicitar"}</Insignia>}>
      <div className="space-y-3">
        {info ? <p className="text-[0.9375rem] leading-relaxed text-humo">{info.explicacion}</p> : <p className="text-[0.9375rem] leading-relaxed text-humo">{TEXTO_AUTORIZACION}</p>}
        {visita?.observaciones ? (
          <Aviso tipo="info">
            <span className="font-semibold">Observaciones{visita.visitado_en ? ` del ${formatoFecha(visita.visitado_en.slice(0, 10))}` : ""}:</span> {visita.observaciones}
          </Aviso>
        ) : null}
        {solicitud?.estado === "aprobado" ? (
          <p className="text-[0.9375rem]">
            Chip <span className="font-semibold">{solicitud.chip}</span> · Registro <span className="font-semibold">{solicitud.numero_registro}</span>
          </p>
        ) : null}
        {accion ? <AccionFederacion animalId={id} accion={accion} /> : null}
      </div>
    </Tarjeta>
  );
}
