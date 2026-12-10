import type { crearClienteServidor } from "@/lib/supabase/server";
import { normalizarCelular } from "@/lib/asistente/crm";
import { DEPARTAMENTOS } from "@/lib/colombia";
import { municipiosDe } from "@/lib/municipios";
import { codigosUbicacion } from "@/lib/ubicacion";
import { igualarNombre } from "@/lib/ubicacion-nombres";
import type { DatosAfiliadoFederacion, Finca, Perfil } from "@/lib/tipos";

type Cliente = Awaited<ReturnType<typeof crearClienteServidor>>;

const vacio = (v: string | null | undefined) => !v || !v.trim() || v.trim() === "Mi nombre";

/**
 * Al probar documento + microchip, lo que FEDEANCO tiene de la persona (tabla `terceros`) y de su criadero (tabla `prefijos`, primero el del libro
 * genealógico) queda GUARDADO en «Mis datos» y en «Datos de la finca»: así se ve ahí cuando quiera consultarlo, sin depender de que haya confirmado una
 * pantalla. Solo llena lo que está vacío (nunca pisa lo que la persona ya escribió) y, si algo falla, no estorba a traer los animales.
 */
export async function aplicarDatosFederacion(supabase: Cliente, userId: string, finca: Pick<Finca, "id" | "nombre" | "departamento" | "municipio" | "vereda" | "pais">, perfil: Perfil | null): Promise<void> {
  try {
    const { data, error } = await supabase.rpc("datos_afiliado_federacion");
    if (error || !data) return;
    const d = data as DatosAfiliadoFederacion;

    // La persona (`terceros`).
    const depto = igualarNombre(DEPARTAMENTOS, d.persona.departamento);
    const celular = normalizarCelular((d.persona.telefonos ?? "").split(/[,;/]/)[0]?.trim() ?? "");
    const persona: Partial<Pick<Perfil, "nombre" | "telefono" | "direccion" | "profesion" | "departamento" | "municipio">> = {};
    if (vacio(perfil?.nombre) && d.persona.nombre?.trim()) persona.nombre = d.persona.nombre.trim().slice(0, 120);
    if (vacio(perfil?.telefono) && celular) persona.telefono = celular;
    if (vacio(perfil?.direccion) && d.persona.direccion?.trim()) persona.direccion = d.persona.direccion.trim().slice(0, 200);
    if (vacio(perfil?.profesion) && d.persona.profesion?.trim()) persona.profesion = d.persona.profesion.trim().slice(0, 80);
    if (vacio(perfil?.departamento) && depto) {
      persona.departamento = depto;
      const mpio = igualarNombre(municipiosDe(depto), d.persona.municipio);
      if (vacio(perfil?.municipio) && mpio) persona.municipio = mpio;
    }
    if (Object.keys(persona).length > 0) {
      const { error: e } = await supabase.from("perfiles").update(persona).eq("id", userId);
      if (e) console.warn("[apriscol] datos de la persona desde FEDEANCO:", e.message);
    }

    // La finca (`prefijos`): el criadero del libro genealógico va primero.
    const p = d.prefijos[0];
    if (p) {
      const dep = igualarNombre(DEPARTAMENTOS, p.departamento);
      const cambios: Partial<Pick<Finca, "nombre" | "vereda" | "departamento" | "municipio">> & Partial<Awaited<ReturnType<typeof codigosUbicacion>>> = {};
      if (vacio(finca.nombre) && p.criadero?.trim()) cambios.nombre = p.criadero.trim().slice(0, 120);
      if (vacio(finca.vereda) && p.direccion?.trim()) cambios.vereda = p.direccion.trim().slice(0, 80);
      if (vacio(finca.departamento) && dep) {
        const mun = igualarNombre(municipiosDe(dep), p.municipio) || null;
        Object.assign(cambios, { departamento: dep, municipio: mun }, await codigosUbicacion(supabase, dep, mun, finca.pais));
      }
      if (Object.keys(cambios).length > 0) {
        const { error: e } = await supabase.from("fincas").update(cambios).eq("id", finca.id);
        if (e) console.warn("[apriscol] datos de la finca desde FEDEANCO:", e.message);
      }
    }
  } catch (e) {
    console.warn("[apriscol] datos desde FEDEANCO:", e instanceof Error ? e.message : e);
  }
}
