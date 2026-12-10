import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MapPin } from "lucide-react";
import { FormFinca, type FincaEditable } from "@/components/FormFinca";
import { FormMisDatos } from "@/components/FormMisDatos";
import { PantallaAuth } from "@/components/PantallaAuth";
import { RecuadroTarjetas, TarjetaOpcion } from "@/components/TarjetaOpcion";
import { celularLegible } from "@/lib/asistente/crm";
import { DEPARTAMENTOS } from "@/lib/colombia";
import { obtenerContexto } from "@/lib/contexto";
import { escena } from "@/lib/escenas";
import { municipiosDe } from "@/lib/municipios";
import { puedeGestionar } from "@/lib/permisos";
import { crearClienteServidor } from "@/lib/supabase/server";
import type { DatosAfiliadoFederacion } from "@/lib/tipos";
import { igualarNombre } from "@/lib/ubicacion-nombres";

export const metadata: Metadata = { title: "Tus datos" };

const PERSONA = "/onboarding/datos?paso=persona";

/**
 * Último paso de la afiliación a FEDEANCO: con documento y microchip ya probados, se muestran los datos que la federación tenía de su finca (de sus
 * prefijos; primero el del libro genealógico) y de la persona (del tercero) para que los revise y corrija lo que haga falta. Nada se guarda sin que
 * lo confirme. Sin esa prueba la base no entrega nada (`datos_afiliado_federacion`) y esta pantalla manda a Hoy.
 */
export default async function PaginaDatosAfiliado({ searchParams }: { searchParams: Promise<{ paso?: string; p?: string }> }) {
  const { paso, p } = await searchParams;
  const { perfil, finca, rol } = await obtenerContexto();
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("datos_afiliado_federacion");
  if (error || !data) redirect("/");
  const datos = data as DatosAfiliadoFederacion;

  if (paso === "persona") {
    const depto = igualarNombre(DEPARTAMENTOS, datos.persona.departamento);
    const primerCelular = (datos.persona.telefonos ?? "").split(/[,;/]/)[0]?.trim() ?? "";
    const inicial = {
      nombre: perfil?.nombre || datos.persona.nombre || "",
      telefono: perfil?.telefono ? celularLegible(perfil.telefono) : primerCelular,
      direccion: perfil?.direccion || datos.persona.direccion || "",
      departamento: perfil?.departamento || depto,
      municipio: perfil?.municipio || (depto ? igualarNombre(municipiosDe(depto), datos.persona.municipio) : ""),
      profesion: perfil?.profesion || datos.persona.profesion || "",
      url: perfil?.url || (/^https?:\/\//i.test(datos.persona.url ?? "") ? (datos.persona.url ?? "") : ""),
    };
    return (
      <PantallaAuth titulo="Tus datos" subtitulo="Estos son los datos que FEDEANCO tiene de ti. Revísalos y corrige lo que haga falta; después los puedes cambiar en «Mis datos».">
        <FormMisDatos inicial={inicial} destino="/" omitir="/" />
      </PantallaAuth>
    );
  }

  const elegido = datos.prefijos.find((x) => x.prefijo === p) ?? datos.prefijos[0];
  const depto = igualarNombre(DEPARTAMENTOS, elegido?.departamento);
  const editable: FincaEditable = {
    id: finca.id,
    nombre: elegido?.criadero?.trim() || finca.nombre,
    departamento: elegido ? depto || null : finca.departamento,
    municipio: elegido ? (depto ? igualarNombre(municipiosDe(depto), elegido.municipio) || null : null) : finca.municipio,
    vereda: elegido ? (elegido.direccion ?? "").slice(0, 80) || null : finca.vereda,
    proposito: finca.proposito,
    moneda: finca.moneda,
    especies: finca.especies,
    logo_path: finca.logo_path,
  };

  // Una especie con animales registrados (ya se trajeron los del libro genealógico) no se puede quitar.
  const enUso = (
    await Promise.all(
      finca.especies.map(async (e) => {
        const { count } = await supabase.from("animales").select("id", { count: "exact", head: true }).eq("finca_id", finca.id).eq("especie", e).is("deleted_at", null);
        return (count ?? 0) > 0 ? e : null;
      }),
    )
  ).filter((e): e is (typeof finca.especies)[number] => e !== null);

  return (
    <PantallaAuth
      titulo="Los datos de tu finca"
      subtitulo={`Estos son los datos que FEDEANCO tiene de tu criadero. Revísalos, elige las especies y para qué las manejas, y corrige lo que haga falta.`}
    >
      {datos.prefijos.length > 1 ? (
        <RecuadroTarjetas compacto>
          <div className="grid grid-cols-1 gap-2.5">
            {datos.prefijos.map((x) => (
              <TarjetaOpcion
                key={x.prefijo ?? x.criadero}
                tamano="normal"
                escena={escena(MapPin, x.en_libro ? "musgo" : "ocre")}
                titulo={x.criadero?.trim() || x.prefijo || "Criadero"}
                detalle={[x.prefijo ? `Prefijo ${x.prefijo}` : null, x.en_libro ? "En tu registro genealógico" : null].filter(Boolean).join(" · ")}
                href={`/onboarding/datos?p=${encodeURIComponent(x.prefijo ?? "")}`}
                activo={x === elegido}
              />
            ))}
          </div>
        </RecuadroTarjetas>
      ) : null}
      {puedeGestionar(rol) ? <FormFinca key={elegido?.prefijo ?? "finca"} finca={editable} especiesEnUso={enUso} siguiente={PERSONA} /> : null}
    </PantallaAuth>
  );
}
