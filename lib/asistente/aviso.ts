/**
 * Aviso de tratamiento de datos personales (Ley 1581 de 2012) que ve quien da su celular al chat.
 *
 * PENDIENTE DE REVISIÓN LEGAL: el texto NO está escrito. `AVISO_TEXTO` es un marcador para reemplazar y `AVISO_VERSION` es lo que queda como constancia en el
 * contacto (`bot_contactos.aviso_version`, con fecha y canal). Cuando llegue el texto legal: cámbialo aquí y sube la versión (por ejemplo «2026-12-xx»); quien ya
 * había dado su celular verá el nuevo aviso al volver a dar su número y su constancia se actualiza.
 */
export const AVISO_VERSION = "pendiente-revision-legal";
export const AVISO_TEXTO = "[Pendiente de revisión legal: aquí va el aviso de tratamiento de datos personales (Ley 1581 de 2012).]";
/** Mientras el texto sea el marcador, el chat no debería publicarse a clientes. */
export const AVISO_ES_MARCADOR = AVISO_VERSION === "pendiente-revision-legal";
