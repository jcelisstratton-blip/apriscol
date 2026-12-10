import "server-only";

/**
 * Envío de correo transaccional con Resend (API REST, sin dependencias). Solo servidor.
 * Sin `RESEND_API_KEY` y `CORREO_REMITENTE` no se envía nada y la función lo dice (devuelve false), para que la pantalla avise en vez de fallar.
 * Nunca lanza: un correo que no sale no debe tumbar la acción que lo pidió (por ejemplo aprobar un pago).
 */
export function correoConfigurado(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.CORREO_REMITENTE);
}

export async function enviarCorreo(m: { para: string; asunto: string; texto: string; html: string }): Promise<boolean> {
  const clave = process.env.RESEND_API_KEY;
  const de = process.env.CORREO_REMITENTE;
  if (!clave || !de || !m.para.includes("@")) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: de, to: [m.para], subject: m.asunto, text: m.texto, html: m.html }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) console.warn("[apriscol] correo no enviado:", r.status);
    return r.ok;
  } catch (e) {
    console.warn("[apriscol] correo no enviado:", e instanceof Error ? e.message : e);
    return false;
  }
}
