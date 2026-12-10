import { FEDERACION } from "@/lib/federacion";
import { PRECIO_AFILIADO_FEDEANCO } from "@/lib/planes";

/**
 * Afiliación a FEDEANCO con entrada endurecida (todo el recorrido vive en `afiliaciones_federacion`):
 *  Orden: pago ANTES de la finca. Al aprobar, el equipo deja a la persona con su finca (Hacienda, tarifa de afiliado); después, documento + microchip
 *  y, solo entonces, los datos de su finca (`prefijos`) y los suyos (`terceros`) para revisarlos.
 *  1. Al crear la cuenta dice que es afiliado; si su correo es el de un tercero afiliado de la federación, queda la solicitud (nunca se le dice si el correo existe).
 *  2. Verifica su correo (el de Supabase Auth). 3. Paga el primer mes de Hacienda con la tarifa de afiliado por Nequi. 4. Adjunta el comprobante.
 *  5. El equipo lo revisa y aprueba (o lo rechaza con un motivo). 6. Solo entonces se piden documento + microchip para traer sus animales.
 */
export type EstadoAfiliacion = "correo_pendiente" | "correo_verificado" | "pago_enviado" | "aprobada";

export const BUCKET_COMPROBANTES = "comprobantes-pago" as const;
export const TIPOS_COMPROBANTE: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };
/** Lo que acepta el bucket (5 MB). Las fotos se reducen en el navegador antes de subir. */
export const TAMANO_MAXIMO_COMPROBANTE = 5 * 1024 * 1024;

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
/** ¿Es la ruta de un comprobante de ESTA persona? (`<user_id>/<uuid>.<ext>`: al pagar todavía no hay finca; la base lo vuelve a exigir.) */
export const comprobanteValido = (ruta: string, userId: string) => new RegExp(`^${userId}/${UUID}\.(jpg|png|webp|pdf)$`, "i").test(ruta);

/** Lo que paga el afiliado: el primer mes de Hacienda con la tarifa de afiliado. */
export const MONTO_AFILIACION = PRECIO_AFILIADO_FEDEANCO;

/** Frases por estado para quien se afilia. */
export const PASOS_AFILIACION: Record<EstadoAfiliacion, { titulo: string; detalle: string }> = {
  correo_pendiente: { titulo: "Verifica tu correo", detalle: "Abre el correo que te enviamos y confirma tu cuenta. Después sigues con el pago." },
  correo_verificado: { titulo: "Paga el primer mes", detalle: "Paga por Nequi y adjunta el comprobante. El equipo de Apriscol lo revisa, crea tu finca y activa tu plan." },
  pago_enviado: { titulo: "Revisando tu comprobante", detalle: "El equipo de Apriscol revisa tu pago. Cuando lo apruebe, vuelves a entrar con tu usuario y tu contraseña y sigues con tus animales y tus datos." },
  aprobada: { titulo: "Afiliación aprobada", detalle: `Tu plan Hacienda con tarifa de afiliado ya está activo. Falta traer tus animales de ${FEDERACION} y revisar tus datos.` },
};

/**
 * PROVISIONAL (se reemplaza cuando el dueño del producto dé los valores reales): lo que paga por Nequi quien pide afiliarse a FEDEANCO desde
 * «Elige tu plan», sin que su correo esté en terceros. Va quemado aquí a propósito, en un solo lugar.
 */
export const AFILIACION_MANUAL = { pesos: 127000, nequi: "3014998201" } as const;
