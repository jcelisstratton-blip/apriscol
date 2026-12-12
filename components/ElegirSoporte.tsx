"use client";

import { useRef, useState } from "react";
import { FileText, Paperclip } from "lucide-react";
import { Aviso } from "@/components/Aviso";
import { Cargando } from "@/components/Cargando";
import { TAMANO_MAXIMO_COMPROBANTE, TIPOS_COMPROBANTE } from "@/lib/afiliacion";
import { comprimirImagen } from "@/lib/imagen-cliente";
import { crearClienteNavegador } from "@/lib/supabase/client";

/**
 * Elegir un soporte (foto o PDF, hasta 5 MB) y subirlo: la foto se reduce antes, el archivo va directo a Storage con el permiso de un solo uso que arma `preparar`,
 * y al terminar avisa la ruta con `onRuta`. Lo usan el comprobante de afiliación y el soporte de los consecutivos.
 */
export function ElegirSoporte({
  bucket,
  preparar,
  ruta,
  onRuta,
  onSubiendo,
  rotulo,
  deshabilitado = false,
}: {
  bucket: string;
  preparar: (tipoMime: string) => Promise<{ path: string; token: string } | { error: string }>;
  /** Ruta ya subida («» = nada todavía). */
  ruta: string;
  onRuta: (ruta: string) => void;
  onSubiendo?: (subiendo: boolean) => void;
  rotulo: string;
  deshabilitado?: boolean;
}) {
  const entrada = useRef<HTMLInputElement>(null);
  const [nombre, setNombre] = useState("");
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const elegir = async (f: File | undefined) => {
    if (!f) return;
    setError(null);
    if (!TIPOS_COMPROBANTE[f.type]) return setError("Usa una foto (JPG, PNG o WebP) o un PDF.");
    if (f.size > TAMANO_MAXIMO_COMPROBANTE * 3) return setError("El archivo es muy pesado (máximo 5 MB).");
    setSubiendo(true);
    onSubiendo?.(true);
    try {
      const esFoto = f.type !== "application/pdf";
      const blob: Blob = esFoto ? await comprimirImagen(f) : f;
      const tipo = esFoto ? (blob.type === "image/png" || blob.type === "image/webp" ? blob.type : "image/jpeg") : "application/pdf";
      if (blob.size > TAMANO_MAXIMO_COMPROBANTE) throw new Error("El archivo es muy pesado (máximo 5 MB).");
      const permiso = await preparar(tipo);
      if ("error" in permiso) throw new Error(permiso.error);
      const { error: e } = await crearClienteNavegador().storage.from(bucket).uploadToSignedUrl(permiso.path, permiso.token, blob, { contentType: tipo });
      if (e) throw new Error("No se pudo subir el archivo. Revisa tu señal e inténtalo de nuevo.");
      setNombre(f.name);
      onRuta(permiso.path);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo subir el archivo.");
    } finally {
      setSubiendo(false);
      onSubiendo?.(false);
      if (entrada.current) entrada.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <input ref={entrada} type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => void elegir(e.target.files?.[0])} aria-label={rotulo} />
      <button
        type="button"
        onClick={() => entrada.current?.click()}
        disabled={subiendo || deshabilitado}
        className="flex min-h-20 w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-arena bg-papel px-4 text-humo transition active:scale-[0.99]"
      >
        {subiendo ? (
          <Cargando texto="Subiendo archivo…" pequeno />
        ) : ruta ? (
          <>
            <FileText className="size-5 shrink-0 text-musgo" strokeWidth={1.75} aria-hidden="true" />
            <span className="min-w-0 text-left">
              <span className="block truncate font-semibold text-tinta [overflow-wrap:anywhere]">{nombre || "Archivo adjunto"}</span>
              <span className="block text-sm">Toca para cambiarlo</span>
            </span>
          </>
        ) : (
          <>
            <Paperclip className="size-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className="text-left">
              <span className="block font-semibold text-tinta">{rotulo}</span>
              <span className="block text-sm">Foto o PDF, hasta 5 MB</span>
            </span>
          </>
        )}
      </button>
      {error ? <Aviso tipo="error">{error}</Aviso> : null}
    </div>
  );
}
