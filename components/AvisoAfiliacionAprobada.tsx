import Link from "next/link";
import { Aviso } from "@/components/Aviso";
import { crearClienteServidor } from "@/lib/supabase/server";

/** Quien ya usa la app y le aprobaron la afiliación: aviso para completar sus datos; al enviarlos pasa a pagar su plan de afiliado. */
export async function AvisoAfiliacionAprobada() {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.rpc("mis_datos_afiliado_nuevo");
  if (!data) return null;
  const completos = Boolean((data as { inventario?: unknown }).inventario);
  return (
    <Aviso tipo="info" className="mt-3">
      Tu afiliación a FEDEANCO fue aprobada.{" "}
      <Link href={completos ? "/onboarding/afiliarme/entrar" : "/onboarding/afiliarme/datos"} className="font-semibold underline underline-offset-4">
        {completos ? "Continuar" : "Completa tus datos"}
      </Link>
    </Aviso>
  );
}
