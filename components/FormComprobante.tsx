"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { ElegirSoporte } from "@/components/ElegirSoporte";
import { enviarComprobante, prepararSubidaComprobante, type EstadoEnvio } from "@/app/onboarding/afiliacion/actions";
import { BUCKET_COMPROBANTES } from "@/lib/afiliacion";

/**
 * Adjuntar el comprobante del pago (foto o PDF) y enviarlo al equipo. El archivo va directo a Storage con un permiso de un solo uso que arma el servidor,
 * en la carpeta de la finca; la foto se reduce antes de subirla. Con `onSubmit`-equivalente: si algo falla, lo elegido no se pierde.
 */
/** `enviar`: acción de servidor que registra la ruta subida (por defecto, el comprobante de un afiliado); `textos` cambia los rótulos (por ejemplo «soporte»). */
export function FormComprobante({ reenvio, enviar: registrar = enviarComprobante, textos }: { reenvio?: boolean; enviar?: (ruta: string) => Promise<EstadoEnvio>; textos?: { adjuntar: string; enviar: string } }) {
  const router = useRouter();
  const [ruta, setRuta] = useState("");
  const [subiendo, setSubiendo] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rotulo = textos?.adjuntar ?? "Adjuntar comprobante";

  const enviar = async () => {
    setError(null);
    setEnviando(true);
    try {
      const r = await registrar(ruta);
      if (!r.ok) return setError(r.error);
      router.refresh();
    } catch {
      setError("No se pudo enviar. Revisa tu señal e inténtalo de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="space-y-3">
      <ElegirSoporte bucket={BUCKET_COMPROBANTES} preparar={prepararSubidaComprobante} ruta={ruta} onRuta={setRuta} onSubiendo={setSubiendo} rotulo={reenvio ? `${rotulo} (otro)` : rotulo} deshabilitado={enviando} />
      {error ? <Aviso tipo="error">{error}</Aviso> : null}
      <Boton type="button" onClick={enviar} pendiente={enviando} cargando="Enviando…" disabled={!ruta || subiendo}>
        {textos?.enviar ?? "Enviar comprobante"}
      </Boton>
    </div>
  );
}
