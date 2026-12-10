import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { crearClienteServidor } from "@/lib/supabase/server";
import { destinoSeguro } from "@/lib/redireccion";

/** Destino del enlace del correo (confirmar cuenta, recuperar contraseña). */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const tipo = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const next = destinoSeguro(searchParams.get("next"));

  const supabase = await crearClienteServidor();
  let error: unknown = new Error("enlace incompleto");
  if (tokenHash && tipo) {
    ({ error } = await supabase.auth.verifyOtp({ type: tipo, token_hash: tokenHash }));
  } else if (code) {
    ({ error } = await supabase.auth.exchangeCodeForSession(code));
  }
  if (!error) {
    // Correo verificado: si la cuenta pidió la afiliación a FEDEANCO, pasa a «correo verificado» y sigue al pago. Cualquier otro caso no cambia nada.
    if (tipo !== "recovery") {
      const { data: afiliacion } = await supabase.rpc("confirmar_correo_afiliado");
      // Quien llega por una invitación a una finca sigue a la invitación (el pago de la afiliación lo retoma al entrar).
      if (afiliacion === "correo_verificado" && !next.startsWith("/invitacion")) return NextResponse.redirect(new URL("/onboarding/afiliacion", origin));
    }
    return NextResponse.redirect(new URL(next, origin));
  }
  const destino = next === "/cambiar-clave" ? "/recuperar?error=enlace" : "/login?error=enlace";
  return NextResponse.redirect(new URL(destino, origin));
}
