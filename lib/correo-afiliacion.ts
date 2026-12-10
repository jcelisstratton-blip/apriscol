/** Texto del correo que recibe la persona cuando el equipo aprueba el pago de su afiliación (puro: se prueba sin enviar nada). */
export function correoAfiliacionAprobada(sitio: string): { asunto: string; texto: string; html: string } {
  const enlace = `${sitio.replace(/\/+$/, "")}/login`;
  const asunto = "Aprobamos tu pago: ya puedes entrar a Apriscol";
  const pasos = [
    "Entra con tu correo y tu contraseña.",
    "Escribe tu número de documento y el microchip de uno de tus animales.",
    "Te llevamos a tu finca con tus animales y tus datos de FEDEANCO.",
  ];
  const texto = [
    "Hola,",
    "",
    "El equipo de Apriscol aprobó el pago de tu afiliación. Tu plan Hacienda con la tarifa de afiliado ya está activo.",
    "",
    "Qué sigue:",
    ...pasos.map((p, i) => `${i + 1}. ${p}`),
    "",
    `Entra aquí: ${enlace}`,
    "",
    "Si no fuiste tú quien se registró, ignora este mensaje.",
  ].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#2b2b2b;line-height:1.5">
<h2 style="color:#4a5a32;margin:0 0 12px">Aprobamos tu pago</h2>
<p>El equipo de Apriscol aprobó el pago de tu afiliación. Tu plan Hacienda con la tarifa de afiliado ya está activo.</p>
<p style="margin:16px 0 4px"><strong>Qué sigue</strong></p>
<ol style="margin:0 0 16px;padding-left:20px">${pasos.map((p) => `<li>${p}</li>`).join("")}</ol>
<p><a href="${enlace}" style="display:inline-block;background:#4a5a32;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:bold">Entrar a Apriscol</a></p>
<p style="font-size:13px;color:#777">Si no fuiste tú quien se registró, ignora este mensaje.</p>
</div>`;
  return { asunto, texto, html };
}
