import { crearClienteServidor } from "@/lib/supabase/server";
import type { ResumenEventos } from "@/lib/tipos";

/** Si la persona es afiliada a FEDEANCO y cuántos eventos no ha respondido. Si la consulta falla, el menú sigue sin «Eventos». */
export async function resumenEventos(): Promise<ResumenEventos> {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.rpc("resumen_eventos");
  return data ?? { afiliado: false, nuevos: 0 };
}
