import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { BotonVolverLogin } from "@/components/BotonVolverLogin";
import { EnlaceBoton } from "@/components/Boton";
import { FormCriaderoAfiliado } from "@/components/FormCriaderoAfiliado";
import { FormDatosAfiliadoNuevo } from "@/components/FormDatosAfiliadoNuevo";
import { FormInventarioAfiliado } from "@/components/FormInventarioAfiliado";
import { PantallaAuth } from "@/components/PantallaAuth";
import { celularLegible } from "@/lib/asistente/crm";
import { DEPARTAMENTOS } from "@/lib/colombia";
import { municipiosDe } from "@/lib/municipios";
import { sinTildes } from "@/lib/texto";
import { PASOS_AFILIADO_NUEVO, pasoSiguiente, type PasoAfiliadoNuevo } from "@/lib/afiliado-nuevo";
import { obtenerUsuario } from "@/lib/contexto";
import { hoyBogota } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Tus datos de afiliación" };

type Guardado = {
  tercero: { documento_tipo: string; documento: string; nombre: string | null; telefonos: string | null; direccion: string | null; departamento: string | null; municipio: string | null; profesion: string | null; url: string | null; fecha_nacimiento: string | null; lugar_nacimiento: string | null } | null;
  criadero: { criadero: string | null; departamento: string | null; municipio: string | null; direccion: string | null; prefijo: string | null } | null;
  inventario: (Record<string, number | string | number[]> & { razas: number[] }) | null;
};

/** La base devuelve los nombres en mayúsculas («BOGOTÁ, D.C.»); los selectores usan los de `lib/colombia` («Bogotá D.C.»). Sin esto se verían vacíos al volver. */
function deLaLista(nombre: string | null | undefined, lista: readonly string[]): string {
  const clave = (t: string) => sinTildes(t).toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!nombre) return "";
  // San Andrés se llama distinto en el DIVIPOLA («ARCHIPIÉLAGO DE SAN ANDRÉS, …»).
  const buscado = clave(nombre).includes("sanandres") ? "sanandresyprovidencia" : clave(nombre);
  return lista.find((x) => clave(x) === buscado) ?? nombre;
}

const TITULOS: Record<PasoAfiliadoNuevo, { titulo: string; detalle: string }> = {
  persona: { titulo: "Tus datos", detalle: "El equipo aprobó tu pago. Cuéntanos quién eres para tu registro en la federación; después lo puedes corregir." },
  criadero: { titulo: "Tu criadero", detalle: "El nombre y la ubicación de tu criadero. El prefijo de tus animales te lo asignamos al terminar." },
  inventario: { titulo: "Tu inventario inicial", detalle: "Las razas que tienes y cuántos animales hay de cada categoría. Es una cuenta aproximada: después registras cada animal." },
};

/**
 * Tras aprobar el equipo el soporte de pago de «Afiliarme a FEDEANCO» (quien no estaba en terceros): datos personales → criadero y prefijo → inventario inicial.
 * Cada paso se puede volver a abrir con `?paso=`; el siguiente exige el anterior (la base lo comprueba). Al terminar sigue a «Elige tu plan».
 */
export default async function PaginaDatosAfiliadoNuevo({ searchParams }: { searchParams: Promise<{ paso?: string }> }) {
  const { paso: pedido } = await searchParams;
  const user = await obtenerUsuario();
  const supabase = await crearClienteServidor();
  const { data } = await supabase.rpc("mis_datos_afiliado_nuevo");
  // Sin soporte aprobado la base devuelve null: se vuelve a la pantalla de pago.
  if (!data) redirect("/onboarding/afiliarme");
  // Quien ya tiene finca (se afilia desde la app) no cierra sesión con «Volver»: regresa a la app.
  const { count: fincas } = await supabase.from("finca_miembros").select("finca_id", { count: "exact", head: true }).eq("user_id", user.id);
  const tieneFinca = (fincas ?? 0) > 0;
  const guardado = data as unknown as Guardado;
  const siguiente = pasoSiguiente(guardado);
  if (!siguiente && !pedido) redirect("/onboarding/afiliarme/entrar");

  const indiceMax = siguiente ? PASOS_AFILIADO_NUEVO.indexOf(siguiente) : PASOS_AFILIADO_NUEVO.length - 1;
  const pedidoValido = PASOS_AFILIADO_NUEVO.find((p) => p === pedido);
  // Se puede volver a un paso ya hecho, pero no saltar a uno que aún no toca.
  const paso: PasoAfiliadoNuevo = pedidoValido && PASOS_AFILIADO_NUEVO.indexOf(pedidoValido) <= indiceMax ? pedidoValido : (siguiente ?? "persona");

  const departamentoPersona = deLaLista(guardado.tercero?.departamento, DEPARTAMENTOS);
  const departamentoCriadero = deLaLista(guardado.criadero?.departamento, DEPARTAMENTOS);
  const { titulo, detalle } = TITULOS[paso];
  return (
    <PantallaAuth titulo={titulo} subtitulo={detalle}>
      {paso === "persona" ? (
        <FormDatosAfiliadoNuevo
          hoy={hoyBogota()}
          inicial={{
            documento_tipo: guardado.tercero?.documento_tipo ?? "CC",
            documento: guardado.tercero?.documento ?? "",
            nombre: guardado.tercero?.nombre ?? "",
            telefono: guardado.tercero?.telefonos ? celularLegible(guardado.tercero.telefonos) : "",
            direccion: guardado.tercero?.direccion ?? "",
            departamento: departamentoPersona,
            municipio: deLaLista(guardado.tercero?.municipio, municipiosDe(departamentoPersona)),
            profesion: guardado.tercero?.profesion ?? "",
            url: guardado.tercero?.url ?? "",
            fecha_nacimiento: guardado.tercero?.fecha_nacimiento ?? "",
            lugar_nacimiento: guardado.tercero?.lugar_nacimiento ?? "",
          }}
        />
      ) : null}
      {paso === "criadero" ? (
        <FormCriaderoAfiliado
          inicial={{
            criadero: guardado.criadero?.criadero ?? "",
            direccion: guardado.criadero?.direccion ?? "",
            departamento: departamentoCriadero,
            municipio: deLaLista(guardado.criadero?.municipio, municipiosDe(departamentoCriadero)),
          }}
        />
      ) : null}
      {paso === "inventario" ? await inventario(supabase, guardado) : null}
      {/* «Volver»: al paso inmediatamente anterior; desde el primero, a la entrada. */}
      {paso === "persona" && tieneFinca ? (
        <EnlaceBoton href="/" variante="secundario">
          Volver
        </EnlaceBoton>
      ) : paso === "persona" ? (
        <BotonVolverLogin />
      ) : (
        <EnlaceBoton href={`/onboarding/afiliarme/datos?paso=${PASOS_AFILIADO_NUEVO[PASOS_AFILIADO_NUEVO.indexOf(paso) - 1]}`} variante="secundario">
          Volver
        </EnlaceBoton>
      )}
    </PantallaAuth>
  );
}

async function inventario(supabase: Awaited<ReturnType<typeof crearClienteServidor>>, guardado: Guardado) {
  const { data: razas, error } = await supabase.from("razas").select("id, nombre, especie").order("nombre");
  if (error) return <Aviso tipo="error">No pudimos cargar las razas. Intenta de nuevo.</Aviso>;
  const cantidades: Record<string, number> = {};
  for (const [k, v] of Object.entries(guardado.inventario ?? {})) if (typeof v === "number") cantidades[k] = v;
  return <FormInventarioAfiliado razas={razas ?? []} inicial={{ razas: guardado.inventario?.razas ?? [], cantidades }} />;
}
