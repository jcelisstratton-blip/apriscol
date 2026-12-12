"use client";

import { useTransition } from "react";
import { LogOut } from "lucide-react";
import { cerrarSesion } from "@/app/login/actions";
import { TarjetaOpcion } from "@/components/TarjetaOpcion";
import { escena } from "@/lib/escenas";

/** Tarjeta «Salir» de las pantallas de registro: cierra la sesión y lleva al login (`cerrarSesion` redirige a /login). */
export function TarjetaSalir({ detalle = "Cierra la sesión y vuelve a la pantalla de entrada." }: { detalle?: string }) {
  const [pendiente, empezar] = useTransition();
  return <TarjetaOpcion tamano="normal" escena={escena(LogOut, "musgo")} titulo="Salir" detalle={detalle} deshabilitada={pendiente} onClick={() => empezar(() => cerrarSesion())} />;
}
