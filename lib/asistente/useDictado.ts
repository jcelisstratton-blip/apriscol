"use client";

import { useEffect, useRef, useState } from "react";
import { IDIOMA_DICTADO, claseReconocedor, mensajeErrorDictado, unirDictado, type Reconocedor } from "@/lib/asistente/voz";

/**
 * El micrófono del chat. `escuchar(previo)` va escribiendo en el campo lo que se dice; `terminar` espera las últimas palabras y `cancelar` corta y
 * descarta lo que llegue después (al enviar o cerrar el chat, para que el campo no se vuelva a llenar solo).
 */
export function useDictado(max: number, alDictar: (texto: string) => void) {
  const [escuchando, setEscuchando] = useState(false);
  const [error, setError] = useState("");
  const actual = useRef<Reconocedor | null>(null);

  function soltar() {
    const r = actual.current;
    actual.current = null;
    if (!r) return;
    r.onresult = r.onerror = r.onend = null;
    r.abort();
  }

  // Si el chat desaparece, el micrófono no se queda abierto.
  useEffect(() => soltar, []);

  function cancelar() {
    soltar();
    setEscuchando(false);
    setError("");
  }

  function escuchar(previo: string) {
    const Clase = claseReconocedor(window);
    if (!Clase) return;
    cancelar();
    const r = new Clase();
    r.lang = IDIOMA_DICTADO;
    // Una frase por toque: el modo continuo repite palabras en Chrome de Android.
    r.continuous = false;
    r.interimResults = true;
    r.onresult = (e) => alDictar(unirDictado(previo, Array.from(e.results, (x) => x[0]?.transcript ?? ""), max));
    r.onerror = (e) => setError(mensajeErrorDictado(e.error));
    r.onend = () => {
      actual.current = null;
      setEscuchando(false);
    };
    actual.current = r;
    try {
      r.start();
      setEscuchando(true);
    } catch {
      actual.current = null;
      setError(mensajeErrorDictado("start"));
    }
  }

  return {
    disponible: typeof window !== "undefined" && claseReconocedor(window) !== null,
    escuchando,
    error,
    escuchar,
    terminar: () => actual.current?.stop(),
    cancelar,
  };
}
