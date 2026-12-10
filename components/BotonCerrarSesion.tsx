import { cerrarSesion } from "@/app/login/actions";

/** «Cerrar sesión» como enlace discreto para las pantallas de entrada (sin menú). */
export function BotonCerrarSesion() {
  return (
    <form action={cerrarSesion} className="text-center">
      <button type="submit" className="min-h-11 px-3 text-[0.9375rem] font-semibold text-musgo">
        Cerrar sesión
      </button>
    </form>
  );
}
