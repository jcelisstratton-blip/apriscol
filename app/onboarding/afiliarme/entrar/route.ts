import { redirect } from "next/navigation";
import { obtenerUsuario } from "@/lib/contexto";
import { crearFincaDelAfiliado } from "@/lib/finca-afiliado";
import { crearClienteServidor } from "@/lib/supabase/server";

/** Puerta de entrada del afiliado nuevo con sus datos completos: deja lista su finca y lo manda a la app. Repetirla no crea otra. */
export async function GET() {
  await obtenerUsuario();
  const { error, destino } = await crearFincaDelAfiliado(await crearClienteServidor());
  // Si algo falta, vuelve a sus datos (con `paso` esa pantalla no redirige: no hay bucle).
  redirect(error ? "/onboarding/afiliarme/datos?paso=inventario" : destino);
}
