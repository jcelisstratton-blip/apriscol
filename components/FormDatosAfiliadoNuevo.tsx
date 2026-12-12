"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FileText, Globe, IdCard, Landmark } from "lucide-react";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { Campo, CLASE_INPUT } from "@/components/Campo";
import { CamposUbicacion } from "@/components/CamposUbicacion";
import { SelectorTarjetas } from "@/components/SelectorTarjetas";
import { guardarDatosAfiliadoNuevo } from "@/app/onboarding/afiliarme/actions";
import { escena } from "@/lib/escenas";

export type DatosAfiliadoNuevo = {
  documento_tipo: string; documento: string; nombre: string; telefono: string; direccion: string; departamento: string; municipio: string;
  profesion: string; url: string; fecha_nacimiento: string; lugar_nacimiento: string;
};

const TIPOS = [
  { valor: "CC", etiqueta: "Cédula", detalle: "De ciudadanía", escena: escena(IdCard, "musgo") },
  { valor: "CE", etiqueta: "Cédula de extranjería", escena: escena(Globe, "ocre") },
  { valor: "NIT", etiqueta: "NIT", detalle: "Empresa", escena: escena(Landmark, "oliva") },
  { valor: "OTRO", etiqueta: "Otro", escena: escena(FileText, "grafito") },
];

/** Paso 1 del afiliado nuevo: sus datos como tercero de la federación. Se envía con `onSubmit`; el documento queda bloqueado una vez guardado. */
export function FormDatosAfiliadoNuevo({ inicial, hoy }: { inicial: DatosAfiliadoNuevo; hoy: string }) {
  const [tipo, setTipo] = useState(inicial.documento_tipo || "CC");
  const [error, setError] = useState<string>();
  const [pendiente, iniciar] = useTransition();
  const router = useRouter();
  const fijo = Boolean(inicial.documento);
  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        const datos = new FormData(ev.currentTarget);
        setError(undefined);
        iniciar(async () => {
          const r = await guardarDatosAfiliadoNuevo(datos);
          if (r.ok) router.push("/onboarding/afiliarme/datos?paso=criadero");
          else setError(r.error);
        });
      }}
      className="space-y-5"
    >
      <SelectorTarjetas titulo="Tipo de documento" nombre="documento_tipo" valor={tipo} onCambio={(v) => setTipo(v || "CC")} opciones={TIPOS} deshabilitado={fijo} />
      <Campo etiqueta="Número de documento" ayuda={fijo ? "El documento no se puede cambiar una vez guardado." : "Solo números, sin puntos."}>
        {(id) => <input id={id} name="documento" inputMode="numeric" defaultValue={inicial.documento} readOnly={fijo} required maxLength={20} className={CLASE_INPUT} />}
      </Campo>
      <Campo etiqueta="Nombre completo">
        {(id) => <input id={id} name="nombre" defaultValue={inicial.nombre} required maxLength={120} autoComplete="name" className={CLASE_INPUT} />}
      </Campo>
      <Campo etiqueta="Fecha de nacimiento">
        {(id) => <input id={id} name="fecha_nacimiento" type="date" defaultValue={inicial.fecha_nacimiento} max={hoy} required className={CLASE_INPUT} />}
      </Campo>
      <Campo etiqueta="Lugar de nacimiento" ayuda="Municipio y departamento, por ejemplo Tunja, Boyacá.">
        {(id) => <input id={id} name="lugar_nacimiento" defaultValue={inicial.lugar_nacimiento} required maxLength={120} className={CLASE_INPUT} />}
      </Campo>
      <Campo etiqueta="Tu celular" ayuda="Opcional.">
        {(id) => <input id={id} name="telefono" type="tel" inputMode="tel" autoComplete="tel" defaultValue={inicial.telefono} maxLength={25} placeholder="Ej. 300 123 4567" className={CLASE_INPUT} />}
      </Campo>
      <Campo etiqueta="Dirección" ayuda="Opcional.">
        {(id) => <input id={id} name="direccion" defaultValue={inicial.direccion} maxLength={200} autoComplete="street-address" className={CLASE_INPUT} />}
      </Campo>
      <CamposUbicacion departamentoInicial={inicial.departamento} municipioInicial={inicial.municipio} />
      <Campo etiqueta="Profesión u oficio" ayuda="Opcional.">
        {(id) => <input id={id} name="profesion" defaultValue={inicial.profesion} maxLength={80} className={CLASE_INPUT} />}
      </Campo>
      <Campo etiqueta="Página web o red social" ayuda="Opcional. Con https://, por ejemplo https://mifinca.co.">
        {(id) => <input id={id} name="url" type="url" inputMode="url" defaultValue={inicial.url} maxLength={200} className={CLASE_INPUT} placeholder="https://" />}
      </Campo>
      {error ? <Aviso tipo="error">{error}</Aviso> : null}
      <Boton type="submit" pendiente={pendiente} cargando="Guardando…">Guardar y seguir</Boton>
    </form>
  );
}
