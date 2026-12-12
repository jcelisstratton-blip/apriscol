import "server-only";
import { DEPARTAMENTOS } from "@/lib/colombia";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { municipiosDe } from "@/lib/municipios";
import type { crearClienteServidor } from "@/lib/supabase/server";
import { igualarNombre } from "@/lib/ubicacion-nombres";

type Cliente = Awaited<ReturnType<typeof crearClienteServidor>>;

/**
 * El afiliado nuevo que ya envió toda su información entra directo a la app: crea (una sola vez) su finca con lo que guardó. La base devuelve los nombres del
 * DIVIPOLA en mayúsculas y aquí se pasan a los de las listas de la app. Devuelve `null` si quedó creada (o ya existía) y el mensaje si no se pudo.
 */
export async function crearFincaDelAfiliado(supabase: Cliente): Promise<string | null> {
  const { data } = await supabase.rpc("mis_datos_afiliado_nuevo");
  const criadero = (data as { criadero?: { departamento?: string | null; municipio?: string | null } | null } | null)?.criadero;
  // San Andrés se llama distinto en el DIVIPOLA («ARCHIPIÉLAGO DE SAN ANDRÉS, …»).
  const nombre = criadero?.departamento?.includes("SAN ANDR") ? "San Andrés y Providencia" : criadero?.departamento;
  const departamento = igualarNombre(DEPARTAMENTOS, nombre);
  const municipio = igualarNombre(municipiosDe(departamento), criadero?.municipio);
  const { error } = await supabase.rpc("crear_mi_finca_afiliado", { p_departamento: departamento, p_municipio: municipio });
  return error ? mensajeAmigable(error.message) : null;
}
