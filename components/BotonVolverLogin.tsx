import { cerrarSesion } from "@/app/login/actions";
import { clasesBoton } from "@/components/Boton";

/**
 * «Volver» de los pasos del afiliado nuevo: cierra la sesión y vuelve a la entrada (`cerrarSesion` redirige a /login). Al entrar de nuevo, `lib/contexto.ts`
 * lo trae a estos pasos y la página abre el primero que aún no está guardado. Lo escrito sin guardar no se conserva (es un dato personal).
 */
export function BotonVolverLogin() {
  return (
    <form action={cerrarSesion} className="space-y-2">
      <button type="submit" className={clasesBoton("secundario")}>
        Volver
      </button>
      <p className="text-center text-sm text-humo">Lo que ya guardaste se conserva. Al volver a entrar sigues en este paso.</p>
    </form>
  );
}
