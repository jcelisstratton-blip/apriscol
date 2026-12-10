import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Encabezado } from "@/components/Encabezado";
import { FormFinca } from "@/components/FormFinca";
import { MapPin } from "lucide-react";
import { RecuadroTarjetas, TarjetaOpcion } from "@/components/TarjetaOpcion";
import { DEPARTAMENTOS } from "@/lib/colombia";
import { escena } from "@/lib/escenas";
import { municipiosDe } from "@/lib/municipios";
import { igualarNombre } from "@/lib/ubicacion-nombres";
import { obtenerContexto } from "@/lib/contexto";
import { aplicarDatosFederacion } from "@/lib/datos-federacion";
import { puedeGestionar } from "@/lib/permisos";
import { crearClienteServidor } from "@/lib/supabase/server";
import type { Especie } from "@/lib/tipos";
import { AyudaModulo } from "@/components/AyudaModulo";
import { AYUDA_PANTALLA } from "@/lib/ayuda-pantallas";

export const metadata: Metadata = { title: "Datos de la finca" };

export default async function PaginaEditarFinca({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const { p } = await searchParams;
  const { finca: guardada, rol, perfil, user } = await obtenerContexto();
  if (!puedeGestionar(rol)) redirect("/mas");
  // Si FEDEANCO tiene el criadero de esta persona (tabla `prefijos`) y aquí faltan datos, se traen y se guardan; después se pueden modificar.
  const supabase = await crearClienteServidor();
  const federacion = await aplicarDatosFederacion(supabase, user.id, guardada, perfil);
  const base = { ...guardada, ...federacion.finca };
  // Los prefijos (criaderos) que FEDEANCO tiene de la persona, el del libro genealógico primero. Elegir uno llena el formulario con sus datos; no se guarda hasta «Guardar cambios».
  const prefijos = federacion.datos?.prefijos ?? [];
  const elegido = p ? prefijos.find((x) => x.prefijo === p) : undefined;
  const depto = elegido ? igualarNombre(DEPARTAMENTOS, elegido.departamento) : "";
  const finca = elegido
    ? {
        ...base,
        nombre: elegido.criadero?.trim() || base.nombre,
        departamento: depto || null,
        municipio: depto ? igualarNombre(municipiosDe(depto), elegido.municipio) || null : null,
        vereda: (elegido.direccion ?? "").slice(0, 80) || null,
      }
    : base;

  // Las especies con animales registrados no se pueden quitar de la finca.
  const enUso: Especie[] = [];
  for (const especie of finca.especies) {
    const { count } = await supabase.from("animales").select("id", { count: "exact", head: true }).eq("finca_id", finca.id).eq("especie", especie).is("deleted_at", null);
    if ((count ?? 0) > 0) enUso.push(especie);
  }

  return (
    <>
      <Link href="/mas" className="-ml-2 mt-3 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-[0.9375rem] font-semibold text-musgo">
        <ChevronLeft className="size-5" strokeWidth={2} /> Más
      </Link>
      <Encabezado titulo="Datos de la finca" subtitulo={finca.nombre} />
      <AyudaModulo ayuda={AYUDA_PANTALLA["/mas/finca"]} />
      <div className="space-y-5 lg:max-w-xl">
        {prefijos.length > 0 ? (
          <section aria-label="Tus prefijos en FEDEANCO" className="space-y-2">
            <h2 className="text-sm font-semibold">Tus prefijos en FEDEANCO</h2>
            <RecuadroTarjetas compacto>
              <div className="grid grid-cols-1 gap-2.5">
                {prefijos.map((x) => (
                  <TarjetaOpcion
                    key={x.prefijo ?? x.criadero}
                    tamano="normal"
                    escena={escena(MapPin, x.en_libro ? "musgo" : "ocre")}
                    titulo={x.criadero?.trim() || x.prefijo || "Criadero"}
                    detalle={[x.prefijo ? `Prefijo ${x.prefijo}` : null, x.municipio, x.en_libro ? "En tu registro genealógico" : null].filter(Boolean).join(" · ")}
                    href={`/mas/finca?p=${encodeURIComponent(x.prefijo ?? "")}`}
                    activo={x === elegido}
                  />
                ))}
              </div>
            </RecuadroTarjetas>
            <p className="text-[0.8125rem] text-humo">Elige uno para llenar el formulario con sus datos; se guarda cuando toques «Guardar cambios».</p>
          </section>
        ) : null}
        <FormFinca key={elegido?.prefijo ?? "guardada"}
          finca={{ id: finca.id, nombre: finca.nombre, departamento: finca.departamento, municipio: finca.municipio, vereda: finca.vereda, proposito: finca.proposito, moneda: finca.moneda, especies: finca.especies, logo_path: finca.logo_path }}
          especiesEnUso={enUso}
        />
      </div>
    </>
  );
}
