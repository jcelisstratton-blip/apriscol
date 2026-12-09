import { AccionFederacion } from "@/components/AccionFederacion";
import { Insignia } from "@/components/Insignia";
import { Tarjeta } from "@/components/Tarjeta";
import { animalCompartido, estadoCompartido, FEDERACION, TEXTO_AUTORIZACION } from "@/lib/federacion";
import { puedeGestionar } from "@/lib/permisos";
import type { CtxFicha } from "./contexto";

/**
 * Compartir este animal con la federación (FEDEANCO). Solo la ve quien gestiona la finca, y solo en animales activos. Si la finca ya comparte todo el
 * hato, lo dice y no ofrece un botón que no cambiaría nada.
 */
export async function TarjetaFederacion({ c }: { c: CtxFicha }) {
  const { id, animal, finca, rol, supabase } = c;
  if (!puedeGestionar(rol) || animal.estado !== "activo") return null;

  const { data } = await supabase
    .from("autorizaciones_federacion")
    .select("animal_id, federacion, revocado_en")
    .eq("finca_id", finca.id)
    .eq("federacion", FEDERACION)
    .is("revocado_en", null)
    .or(`animal_id.is.null,animal_id.eq.${id}`);
  const estado = estadoCompartido(data ?? []);
  const compartido = animalCompartido(estado, id);

  return (
    <Tarjeta titulo={`Compartir con ${FEDERACION}`} id="federacion" acciones={<Insignia tono={compartido ? "ok" : "neutro"}>{compartido ? "Compartido" : "No compartido"}</Insignia>}>
      {estado.finca ? (
        <p className="text-[0.9375rem] text-humo">Compartes toda tu finca con {FEDERACION}, así que este animal ya se comparte. Puedes cambiarlo en Más → Compartir con {FEDERACION}.</p>
      ) : (
        <div className="space-y-3">
          <p className="text-[0.9375rem] leading-relaxed text-humo">{TEXTO_AUTORIZACION}</p>
          <AccionFederacion animalId={id} activa={compartido} nombre="este animal" />
        </div>
      )}
    </Tarjeta>
  );
}
