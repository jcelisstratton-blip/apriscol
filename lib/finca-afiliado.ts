import "server-only";
import { DEPARTAMENTOS } from "@/lib/colombia";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { municipiosDe } from "@/lib/municipios";
import type { crearClienteServidor } from "@/lib/supabase/server";
import { igualarNombre } from "@/lib/ubicacion-nombres";

type Cliente = Awaited<ReturnType<typeof crearClienteServidor>>;

/**
 * El afiliado que ya envió toda su información: queda con su finca (se crea una sola vez, o se usa la que ya tenía) con lo que guardó. La base devuelve los nombres
 * del DIVIPOLA en mayúsculas y aquí se pasan a los de las listas de la app. La primera vez que su finca queda como afiliada se deja pedido el pago del plan de
 * afiliado y `destino` es la pantalla de pago; después, la app. `error` es el mensaje si no se pudo.
 */
export async function crearFincaDelAfiliado(supabase: Cliente): Promise<{ error: string | null; destino: string }> {
  const { data } = await supabase.rpc("mis_datos_afiliado_nuevo");
  const criadero = (data as { criadero?: { departamento?: string | null; municipio?: string | null } | null } | null)?.criadero;
  // San Andrés se llama distinto en el DIVIPOLA («ARCHIPIÉLAGO DE SAN ANDRÉS, …»).
  const nombre = criadero?.departamento?.includes("SAN ANDR") ? "San Andrés y Providencia" : criadero?.departamento;
  const departamento = igualarNombre(DEPARTAMENTOS, nombre);
  const municipio = igualarNombre(municipiosDe(departamento), criadero?.municipio);
  const { data: antes } = await supabase.from("fincas").select("id").eq("tarifa", "afiliado_fedeanco");
  const { data: fincaId, error } = await supabase.rpc("crear_mi_finca_afiliado", { p_departamento: departamento, p_municipio: municipio });
  if (error) return { error: mensajeAmigable(error.message), destino: "/" };
  if (!fincaId || antes?.some((f) => f.id === fincaId)) return { error: null, destino: "/" };
  // Si el pago no se puede pedir aquí, igual entra: en «Plan de esta finca» tiene el botón.
  const { error: sinPago } = await supabase.rpc("solicitar_renovacion_plan", { p_finca: fincaId, p_periodo: "mensual" });
  return { error: null, destino: sinPago ? "/" : "/mas/plan" };
}
