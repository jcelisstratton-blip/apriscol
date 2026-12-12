"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Paperclip } from "lucide-react";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { Cargando } from "@/components/Cargando";
import { enviarComprobante, prepararSubidaComprobante, type EstadoEnvio } from "@/app/onboarding/afiliacion/actions";
import { BUCKET_COMPROBANTES, TAMANO_MAXIMO_COMPROBANTE, TIPOS_COMPROBANTE } from "@/lib/afiliacion";
import { comprimirImagen } from "@/lib/imagen-cliente";
import { crearClienteNavegador } from "@/lib/supabase/client";

/**
 * Adjuntar el comprobante del pago (foto o PDF) y enviarlo al equipo. El archivo va directo a Storage con un permiso de un solo uso que arma el servidor,
 * en la carpeta de la finca; la foto se reduce antes de subirla. Con `onSubmit`-equivalente: si algo falla, lo elegido no se pierde.
 */
/** `enviar`: acción de servidor que registra la ruta subida (por defecto, el comprobante de un afiliado); `textos` cambia los rótulos (por ejemplo «soporte»). */
export function FormComprobante({ reenvio, enviar: registrar = enviarComprobante, textos }: { reenvio?: boolean; enviar?: (ruta: string) => Promise<EstadoEnvio>; textos?: { adjuntar: string; enviar: string } }) {
  const router = useRouter();
  const entrada = useRef<HTMLInputElement>(null);
  const [ruta, setRuta] = useState("");
  const [nombre, setNombre] = useState("");
  const [subiendo, setSubiendo] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const elegir = async (f: File | undefined) => {
    if (!f) return;
    setError(null);
    if (!TIPOS_COMPROBANTE[f.type]) return setError("Usa una foto (JPG, PNG o WebP) o un PDF.");
    if (f.size > TAMANO_MAXIMO_COMPROBANTE * 3) return setError("El archivo es muy pesado (máximo 5 MB).");
    setSubiendo(true);
    try {
      const esFoto = f.type !== "application/pdf";
      const blob: Blob = esFoto ? await comprimirImagen(f) : f;
      const tipo = esFoto ? (blob.type === "image/png" || blob.type === "image/webp" ? blob.type : "image/jpeg") : "application/pdf";
      if (blob.size > TAMANO_MAXIMO_COMPROBANTE) throw new Error("El archivo es muy pesado (máximo 5 MB).");
      const permiso = await prepararSubidaComprobante(tipo);
      if ("error" in permiso) throw new Error(permiso.error);
      const { error: e } = await crearClienteNavegador().storage.from(BUCKET_COMPROBANTES).uploadToSignedUrl(permiso.path, permiso.token, blob, { contentType: tipo });
      if (e) throw new Error("No se pudo subir el comprobante. Revisa tu señal e inténtalo de nuevo.");
      setRuta(permiso.path);
      setNombre(f.name);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo subir el comprobante.");
    } finally {
      setSubiendo(false);
      if (entrada.current) entrada.current.value = "";
    }
  };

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
      <input ref={entrada} type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => void elegir(e.target.files?.[0])} aria-label="Comprobante de pago" />
      <button
        type="button"
        onClick={() => entrada.current?.click()}
        disabled={subiendo || enviando}
        className="flex min-h-20 w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-arena bg-papel px-4 text-humo transition active:scale-[0.99]"
      >
        {subiendo ? (
          <Cargando texto="Subiendo comprobante…" pequeno />
        ) : ruta ? (
          <>
            <FileText className="size-5 shrink-0 text-musgo" strokeWidth={1.75} aria-hidden="true" />
            <span className="min-w-0 text-left">
              <span className="block truncate font-semibold text-tinta [overflow-wrap:anywhere]">{nombre || "Comprobante adjunto"}</span>
              <span className="block text-sm">Toca para cambiarlo</span>
            </span>
          </>
        ) : (
          <>
            <Paperclip className="size-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className="text-left">
              <span className="block font-semibold text-tinta">{reenvio ? `${textos?.adjuntar ?? "Adjuntar comprobante"} (otro)` : (textos?.adjuntar ?? "Adjuntar comprobante")}</span>
              <span className="block text-sm">Foto o PDF, hasta 5 MB</span>
            </span>
          </>
        )}
      </button>
      {error ? <Aviso tipo="error">{error}</Aviso> : null}
      <Boton type="button" onClick={enviar} pendiente={enviando} cargando="Enviando…" disabled={!ruta || subiendo}>
        {textos?.enviar ?? "Enviar comprobante"}
      </Boton>
    </div>
  );
}
