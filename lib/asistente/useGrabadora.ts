"use client";

import { useEffect, useRef, useState } from "react";
import { FORMATOS_AUDIO, MAX_SEGUNDOS_AUDIO, MENSAJE_AUDIO_CORTO, MIN_MILISEGUNDOS_AUDIO, mensajeErrorMicrofono } from "@/lib/asistente/voz";

type Sesion = { grabadora: MediaRecorder; flujo: MediaStream; reloj: ReturnType<typeof setInterval> };

/** Graba un audio con el micrófono. `enviar` entrega el audio a `alTerminar`; `cancelar` lo descarta. Al llegar al máximo se envía solo. */
export function useGrabadora(alTerminar: (audio: Blob) => void) {
  const [grabando, setGrabando] = useState(false);
  const [segundos, setSegundos] = useState(0);
  const [error, setError] = useState("");
  const sesion = useRef<Sesion | null>(null);
  // Cambia al cancelar: si el permiso llega tarde, ese micrófono se cierra sin grabar.
  const turno = useRef(0);
  const entregar = useRef(alTerminar);
  useEffect(() => {
    entregar.current = alTerminar;
  });

  function cerrar(descartar: boolean) {
    const s = sesion.current;
    sesion.current = null;
    if (!s) return;
    clearInterval(s.reloj);
    if (descartar) s.grabadora.onstop = null;
    if (s.grabadora.state !== "inactive") s.grabadora.stop();
    s.flujo.getTracks().forEach((t) => t.stop());
    setGrabando(false);
  }

  function cancelar() {
    turno.current += 1;
    cerrar(true);
    setError("");
  }

  // Si el chat desaparece, el micrófono no se queda abierto.
  useEffect(
    () => () => {
      turno.current += 1;
      const s = sesion.current;
      if (!s) return;
      clearInterval(s.reloj);
      s.grabadora.onstop = null;
      s.flujo.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  async function grabar() {
    cancelar();
    const mio = turno.current;
    let flujo: MediaStream | null = null;
    try {
      flujo = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (mio !== turno.current || sesion.current) {
        flujo.getTracks().forEach((t) => t.stop());
        return;
      }
      const formato = FORMATOS_AUDIO.find((f) => MediaRecorder.isTypeSupported(f));
      const grabadora = new MediaRecorder(flujo, { ...(formato ? { mimeType: formato } : {}), audioBitsPerSecond: 32_000 });
      const trozos: Blob[] = [];
      const inicio = Date.now();
      grabadora.ondataavailable = (e) => {
        if (e.data.size) trozos.push(e.data);
      };
      grabadora.onstop = () => {
        if (Date.now() - inicio < MIN_MILISEGUNDOS_AUDIO || trozos.length === 0) setError(MENSAJE_AUDIO_CORTO);
        else entregar.current(new Blob(trozos, { type: grabadora.mimeType || formato || "audio/webm" }));
      };
      grabadora.start();
      setSegundos(0);
      setGrabando(true);
      const reloj = setInterval(() => {
        const van = Math.floor((Date.now() - inicio) / 1000);
        setSegundos(Math.min(van, MAX_SEGUNDOS_AUDIO));
        if (van >= MAX_SEGUNDOS_AUDIO) cerrar(false);
      }, 250);
      sesion.current = { grabadora, flujo, reloj };
    } catch (e) {
      flujo?.getTracks().forEach((t) => t.stop());
      if (mio === turno.current) setError(mensajeErrorMicrofono(e instanceof Error ? e.name : ""));
    }
  }

  return {
    disponible: typeof window !== "undefined" && typeof window.MediaRecorder === "function" && Boolean(navigator.mediaDevices?.getUserMedia),
    grabando,
    segundos,
    error,
    grabar,
    enviar: () => cerrar(false),
    cancelar,
  };
}
