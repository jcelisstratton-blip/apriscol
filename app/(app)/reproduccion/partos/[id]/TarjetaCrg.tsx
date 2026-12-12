import { Insignia } from "@/components/Insignia";
import { SolicitarCrg } from "@/components/SolicitarCrg";
import { Tarjeta } from "@/components/Tarjeta";
import { etiquetaAnimal } from "@/lib/animal";
import { infoEstado, FEDERACION, yaEnLibro } from "@/lib/federacion";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/tipos";
import type { ConsecutivosCrg, Cria, EstadoSolicitudFederacion } from "@/lib/tipos";

/**
 * «Solicitar CRG» de las crías vivas de este parto que ya son animales activos del hato (las que no tienen arete aún no se pueden registrar). Solo lo ve quien
 * gestiona la finca. El afiliado a FEDEANCO pide el CRG (se revisan sus consecutivos en el servidor); quien no lo es ve «Afiliarse a FEDEANCO».
 */
export async function TarjetaCrg({ supabase, fincaId, partoId, crias }: { supabase: SupabaseClient<Database>; fincaId: string; partoId: string; crias: Cria[] }) {
  const ids = crias.filter((c) => c.vivo && c.animal_id).map((c) => c.animal_id as string);
  if (ids.length === 0) return null;
  const { data: animales } = await supabase.from("animales").select("id, numero_arete, nombre, estado, libro_id").eq("finca_id", fincaId).in("id", ids);
  const candidatas = crias.map((c) => ({ c, a: animales?.find((h) => h.id === c.animal_id) })).filter((x) => x.a && x.a.estado === "activo" && !yaEnLibro(x.a.libro_id));
  if (candidatas.length === 0) return null;

  const [{ data: solicitudes }, { data: consecutivos }] = await Promise.all([
    supabase.from("solicitudes_registro_federacion").select("animal_id, estado, formulario_servicio, consecutivo_servicio_numero, consecutivo_nacimiento_numero, consecutivo_crg_numero, chip").eq("finca_id", fincaId).eq("federacion", FEDERACION).in("animal_id", candidatas.map((x) => x.c.animal_id as string)),
    supabase.rpc("consecutivos_para_crg", { p_parto: partoId }),
  ]);
  const afiliado = Boolean(consecutivos?.afiliado);
  const datos: ConsecutivosCrg = consecutivos ?? { afiliado: false, requeridos: [], chips: [] };

  return (
    <Tarjeta titulo="Certificado de registro (CRG)" id="crg">
      <p className="mb-2 text-sm text-humo">
        El CRG registra a la cría con {FEDERACION}. {afiliado ? "Al pedirlo revisamos que tengas los formularios disponibles." : `Para pedirlo debes ser afiliado a ${FEDERACION}.`}
      </p>
      <ul className="divide-y divide-arena">
        {candidatas.map(({ c, a }) => {
          const s = solicitudes?.find((x) => x.animal_id === c.animal_id);
          const info = s ? infoEstado(s.estado as EstadoSolicitudFederacion) : null;
          // Una solicitud pedida desde la ficha no trae consecutivos: aquí se completan.
          const sinConsecutivos = !s || (!s.consecutivo_crg_numero && s.estado !== "aprobado");
          return (
            <li key={c.id} className="space-y-2 py-3">
              <div className="flex items-center justify-between gap-3">
                <span className="min-w-0 font-semibold [overflow-wrap:anywhere]">{etiquetaAnimal(a!)}</span>
                {info ? <Insignia tono={info.tono}>{info.etiqueta}</Insignia> : null}
              </div>
              {s?.consecutivo_crg_numero ? (
                <p className="text-sm text-humo [overflow-wrap:anywhere]">
                  Consecutivos: {s.formulario_servicio} n.º {s.consecutivo_servicio_numero} · A04 n.º {s.consecutivo_nacimiento_numero} · A05 n.º {s.consecutivo_crg_numero}{s.chip ? ` · Chip ${s.chip}` : ""}
                </p>
              ) : null}
              {sinConsecutivos ? <SolicitarCrg partoId={partoId} animalId={c.animal_id as string} consecutivos={datos} /> : null}
            </li>
          );
        })}
      </ul>
    </Tarjeta>
  );
}
