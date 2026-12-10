import type { crearClienteServidor } from "@/lib/supabase/server";
import { normalizarCelular } from "@/lib/asistente/crm";
import { DEPARTAMENTOS } from "@/lib/colombia";
import { municipiosDe } from "@/lib/municipios";
import { codigosUbicacion } from "@/lib/ubicacion";
import { igualarNombre } from "@/lib/ubicacion-nombres";
import type { OpcionPrefijo } from "@/components/FormFinca";
import type { DatosAfiliadoFederacion, Finca, Perfil } from "@/lib/tipos";

type Cliente = Awaited<ReturnType<typeof crearClienteServidor>>;

const vacio = (v: string | null | undefined) => !v || !v.trim() || v.trim() === "Mi nombre";

/**
 * Al probar documento + microchip, lo que FEDEANCO tiene de la persona (tabla `terceros`) y de su criadero (tabla `prefijos`, primero el del libro
 * genealógico) queda GUARDADO en «Mis datos» y en «Datos de la finca»: así se ve ahí cuando quiera consultarlo, sin depender de que haya confirmado una
 * pantalla. Solo trae los datos mientras no haya nada propio (nunca pisa lo que la persona ya escribió ni se los vuelve a poner si los borra) y, si algo falla, no estorba a traer los animales. Devuelve lo que guardó, para que la pantalla que lo pidió lo muestre sin esperar otra carga. Se llama al traer los animales y también al abrir «Mis datos» y «Datos de la finca» (así una cuenta que trajo sus animales antes de este cambio también los ve).
 */
export type CambiosFederacion = {
  /** Lo que FEDEANCO tiene (null si la persona no es afiliada verificada): también lo usan las pantallas para mostrar lo informativo. */
  datos: DatosAfiliadoFederacion | null;
  persona: Partial<Pick<Perfil, "nombre" | "telefono" | "direccion" | "profesion" | "departamento" | "municipio" | "url">>;
  finca: Partial<Pick<Finca, "nombre" | "vereda" | "departamento" | "municipio" | "prefijo">>;
};

export async function aplicarDatosFederacion(supabase: Cliente, userId: string, finca: Pick<Finca, "id" | "nombre" | "departamento" | "municipio" | "vereda" | "pais" | "prefijo">, perfil: Perfil | null, opciones: { alVincular?: boolean } = {}): Promise<CambiosFederacion> {
  const aplicados: CambiosFederacion = { datos: null, persona: {}, finca: {} };
  try {
    const { data, error } = await supabase.rpc("datos_afiliado_federacion");
    if (error || !data) return aplicados;
    const d = data as DatosAfiliadoFederacion;
    aplicados.datos = d;

    // Solo se trae cuando todavía no hay nada propio: si la persona ya llenó o vació sus datos, no se le vuelve a poner lo de la federación.
    const personaVacia = vacio(perfil?.nombre) && vacio(perfil?.telefono) && vacio(perfil?.direccion) && vacio(perfil?.departamento) && vacio(perfil?.profesion) && vacio(perfil?.url);
    // Al vincular una cuenta que ya existía, su ubicación escrita a mano (sin vereda) se reemplaza por la oficial de la federación, una sola vez.
    const fincaVacia = opciones.alVincular ? !finca.vereda : !finca.departamento && !finca.vereda;

    // La persona (`terceros`).
    const depto = igualarNombre(DEPARTAMENTOS, d.persona.departamento);
    const celular = normalizarCelular((d.persona.telefonos ?? "").split(/[,;/]/)[0]?.trim() ?? "");
    const persona: CambiosFederacion["persona"] = {};
    if (vacio(perfil?.nombre) && d.persona.nombre?.trim()) persona.nombre = d.persona.nombre.trim().slice(0, 120);
    if (vacio(perfil?.telefono) && celular) persona.telefono = celular;
    if (vacio(perfil?.direccion) && d.persona.direccion?.trim()) persona.direccion = d.persona.direccion.trim().slice(0, 200);
    if (vacio(perfil?.profesion) && d.persona.profesion?.trim()) persona.profesion = d.persona.profesion.trim().slice(0, 80);
    const url = (d.persona.url ?? "").trim();
    if (vacio(perfil?.url) && /^https?:\/\/\S+$/i.test(url) && url.length <= 200) persona.url = url;
    if (vacio(perfil?.departamento) && depto) {
      persona.departamento = depto;
      const mpio = igualarNombre(municipiosDe(depto), d.persona.municipio);
      if (vacio(perfil?.municipio) && mpio) persona.municipio = mpio;
    }
    if (personaVacia && Object.keys(persona).length > 0) {
      const { error: e } = await supabase.from("perfiles").update(persona).eq("id", userId);
      if (e) console.warn("[apriscol] datos de la persona desde FEDEANCO:", e.message);
      else aplicados.persona = persona;
    }

    // La finca (`prefijos`): el criadero del libro genealógico va primero.
    const p = d.prefijos[0];
    // El prefijo del libro genealógico queda como el de la finca mientras no haya elegido otro.
    if (p?.prefijo && !finca.prefijo) {
      const { error: e } = await supabase.from("fincas").update({ prefijo: p.prefijo }).eq("id", finca.id);
      if (e) console.warn("[apriscol] prefijo de la finca desde FEDEANCO:", e.message);
      else aplicados.finca.prefijo = p.prefijo;
    }
    if (p && fincaVacia) {
      const dep = igualarNombre(DEPARTAMENTOS, p.departamento);
      const cambios: Partial<Pick<Finca, "nombre" | "vereda" | "departamento" | "municipio">> & Partial<Awaited<ReturnType<typeof codigosUbicacion>>> = {};
      if (vacio(finca.nombre) && p.criadero?.trim()) cambios.nombre = p.criadero.trim().slice(0, 120);
      if (vacio(finca.vereda) && p.direccion?.trim()) cambios.vereda = p.direccion.trim().slice(0, 80);
      if ((opciones.alVincular || vacio(finca.departamento)) && dep) {
        const mun = igualarNombre(municipiosDe(dep), p.municipio) || null;
        Object.assign(cambios, { departamento: dep, municipio: mun }, await codigosUbicacion(supabase, dep, mun, finca.pais));
      }
      if (Object.keys(cambios).length > 0) {
        const { error: e } = await supabase.from("fincas").update(cambios).eq("id", finca.id);
        if (e) console.warn("[apriscol] datos de la finca desde FEDEANCO:", e.message);
        else aplicados.finca = { nombre: cambios.nombre, vereda: cambios.vereda, departamento: cambios.departamento, municipio: cambios.municipio };
      }
    }
  } catch (e) {
    console.warn("[apriscol] datos desde FEDEANCO:", e instanceof Error ? e.message : e);
  }
  return aplicados;
}

/** Los prefijos del afiliado como opciones del formulario de la finca: el del libro genealógico primero y luego el asignado y los que pidió (sin repetir; la base ya los entrega así). */
export function opcionesPrefijo(datos: DatosAfiliadoFederacion | null): OpcionPrefijo[] {
  return (datos?.prefijos ?? [])
    .filter((x) => x.prefijo)
    .map((x) => ({ valor: x.prefijo!, etiqueta: x.prefijo!, detalle: x.en_libro ? "En tu registro genealógico" : x.asignado ? "Asignado por la federación" : "Solicitado a la federación" }));
}
