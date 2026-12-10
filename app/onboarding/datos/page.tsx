import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FormFinca } from "@/components/FormFinca";
import { FormMisDatos } from "@/components/FormMisDatos";
import { PantallaAuth } from "@/components/PantallaAuth";
import { celularLegible } from "@/lib/asistente/crm";
import { obtenerContexto } from "@/lib/contexto";
import { aplicarDatosFederacion, opcionesPrefijo } from "@/lib/datos-federacion";
import { puedeGestionar } from "@/lib/permisos";
import { crearClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Tus datos" };

const PERSONA = "/onboarding/datos?paso=persona";

/**
 * Último paso de la afiliación a FEDEANCO: con documento y microchip ya probados, los datos que la federación tenía de su criadero (`prefijos`) y de la
 * persona (`terceros`) ya quedaron guardados en la finca y en «Mis datos»; aquí se muestran para que los revise y corrija lo que haga falta (después los
 * encuentra en esas dos pantallas). Sin la prueba de documento y microchip la base no entrega nada y esta pantalla manda a Hoy.
 */
export default async function PaginaDatosAfiliado({ searchParams }: { searchParams: Promise<{ paso?: string }> }) {
  const { paso } = await searchParams;
  const { perfil, finca: guardada, rol, user } = await obtenerContexto();
  const supabase = await crearClienteServidor();
  const federacion = await aplicarDatosFederacion(supabase, user.id, guardada, perfil);
  if (!federacion.datos) redirect("/");

  if (paso === "persona") {
    const p = { ...perfil, ...federacion.persona };
    return (
      <PantallaAuth titulo="Tus datos" subtitulo="Estos son los datos que FEDEANCO tiene de ti. Revísalos y corrige lo que haga falta; después los puedes cambiar en «Mis datos».">
        <FormMisDatos
          inicial={{
            nombre: p.nombre === "Mi nombre" ? "" : (p.nombre ?? ""),
            telefono: p.telefono ? celularLegible(p.telefono) : "",
            direccion: p.direccion ?? "",
            departamento: p.departamento ?? "",
            municipio: p.municipio ?? "",
            profesion: p.profesion ?? "",
            url: p.url ?? "",
          }}
          destino="/"
          omitir="/"
        />
      </PantallaAuth>
    );
  }

  const finca = { ...guardada, ...federacion.finca };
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
    <PantallaAuth titulo="Los datos de tu finca" subtitulo="Estos son los datos que FEDEANCO tiene de tu criadero. Revísalos, elige el prefijo y para qué manejas tus animales, y corrige lo que haga falta.">
      {puedeGestionar(rol) ? (
        <FormFinca
          finca={{ id: finca.id, nombre: finca.nombre, departamento: finca.departamento, municipio: finca.municipio, vereda: finca.vereda, proposito: finca.proposito, moneda: finca.moneda, especies: finca.especies, logo_path: finca.logo_path, prefijo: finca.prefijo }}
          especiesEnUso={enUso}
          siguiente={PERSONA}
          prefijos={opcionesPrefijo(federacion.datos)}
        />
      ) : null}
    </PantallaAuth>
  );
}
