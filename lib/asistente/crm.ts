import { Ban, Headset, MessageCircle, MessagesSquare, Sparkles, UserCheck, Users } from "lucide-react";
import { escena, type EscenaDef } from "@/lib/escenas";

/**
 * CRM del asistente de atención al cliente: reglas compartidas por el panel del superadmin, la cuenta («Mi celular») y el servidor del bot.
 * La autoridad es la base (`supabase/migrations/20261205153251_crm_asistente.sql`): aquí solo hay espejos para mostrar y validar antes de enviar.
 */

/** Cupo del bot (decisión del dueño, 5 dic 2026). Espejo de `private.bot_cupo`: sin plan, 5 preguntas en total; con plan, 15 por día de Colombia. */
export const TOPE_SIN_PLAN = 5;
export const TOPE_CON_PLAN_DIA = 15;
/** Tope que `private.bot_cupo` le da a una cuenta del administrador de la plataforma. Solo vale con su sesión verificada: nadie lo gana escribiendo su celular. */
export const TOPE_ADMINISTRADOR = 1_000_000;

/**
 * Celular en formato internacional («+573001234567»). Espejo de `private.normalizar_celular`: acepta «300 123 4567», «+57 300-123-4567», «573001234567» y
 * «0057…»; un número de otro país solo con «+» o «00». Si no parece un celular, null.
 */
export function normalizarCelular(texto: string | null | undefined): string | null {
  const crudo = (texto ?? "").trim();
  let n = crudo.replace(/\D/g, "");
  let intl = crudo.startsWith("+");
  if (n.startsWith("00")) {
    n = n.slice(2);
    intl = true;
  }
  if (/^3\d{9}$/.test(n) && !intl) return `+57${n}`;
  if (/^573\d{9}$/.test(n)) return `+${n}`;
  if (n.startsWith("57")) return null;
  if (intl && /^[1-9]\d{7,14}$/.test(n)) return `+${n}`;
  return null;
}

/** «+573001234567» → «+57 300 123 4567» para leerlo de un vistazo; otro país, tal cual. */
export function celularLegible(celular: string | null): string {
  if (!celular) return "Sin celular";
  const m = /^\+57(3\d{2})(\d{3})(\d{4})$/.exec(celular);
  return m ? `+57 ${m[1]} ${m[2]} ${m[3]}` : celular;
}

export const ESTADOS_CONTACTO = ["nuevo", "en_conversacion", "con_persona", "cliente", "descartado"] as const;
export type EstadoContacto = (typeof ESTADOS_CONTACTO)[number];

export function esEstadoContacto(v: unknown): v is EstadoContacto {
  return typeof v === "string" && (ESTADOS_CONTACTO as readonly string[]).includes(v);
}

/** Cómo se ve cada estado de seguimiento: título, una línea que explica cuándo se usa y su escena. */
export const ESTADO_CONTACTO: Record<EstadoContacto, { titulo: string; detalle: string; escena: EscenaDef; tono: "neutro" | "ok" | "alerta" | "aviso" | "musgo" }> = {
  nuevo: { titulo: "Nuevo", detalle: "Dio su celular y todavía no pregunta", escena: escena(Sparkles, "ocre"), tono: "aviso" },
  en_conversacion: { titulo: "En conversación", detalle: "Ya le hizo preguntas al asistente", escena: escena(MessagesSquare, "musgo"), tono: "musgo" },
  con_persona: { titulo: "Con una persona", detalle: "Pidió ayuda humana o el asistente no pudo", escena: escena(Headset, "arcilla"), tono: "alerta" },
  cliente: { titulo: "Cliente", detalle: "Tiene una finca con plan", escena: escena(UserCheck, "oliva"), tono: "ok" },
  descartado: { titulo: "Descartado", detalle: "No hay nada más que hacer", escena: escena(Ban, "grafito"), tono: "neutro" },
};

export const ESCENA_TODOS_CONTACTOS = escena(Users, "musgo", MessageCircle);

export const ETIQUETA_CANAL: Record<string, string> = { web: "Chat de la web", whatsapp: "WhatsApp" };

export const ETIQUETA_VINCULO: Record<string, string> = {
  sesion: "entró con su cuenta",
  celular: "por el celular de su perfil",
  manual: "vinculada a mano",
};

export const ETIQUETA_RESULTADO: Record<string, string> = {
  pendiente: "Respondiendo…",
  respondida: "Respondida",
  sin_cupo: "Sin preguntas disponibles",
  error: "El asistente no pudo responder",
};

/** Lo que devuelven `bot_identificar` y `bot_reservar_pregunta`. */
export type EstadoBot = {
  contacto_id: string;
  estado: EstadoContacto;
  con_plan: boolean;
  tope: number;
  usadas: number;
  restantes: number;
  periodo: "dia" | "total";
  tiene_celular: boolean;
  aviso_version: string | null;
};
export type ReservaBot = EstadoBot & { mensaje_id: string; permitida: boolean; repetida: boolean };

/** Una fila de la lista del panel (`admin_bot_contactos`). */
export type FilaContactoBot = {
  id: string;
  celular: string | null;
  nombre: string | null;
  canal_origen: string;
  primera_vez: string;
  ultima_vez: string;
  estado: EstadoContacto;
  cuenta_email: string;
  vinculo: string | null;
  con_plan: boolean;
  preguntas: number;
  total: number;
};

/** Una pregunta con su respuesta (`admin_bot_mensajes`). */
export type MensajeBot = {
  id: string;
  conversacion: string;
  canal: string;
  pregunta: string;
  respuesta: string | null;
  resultado: "pendiente" | "respondida" | "sin_cupo" | "error";
  error: string | null;
  created_at: string;
  respondida_en: string | null;
  /** Es la primera pregunta de su conversación (ahí se dibuja «Empezó la conversación»). */
  inicio_conversacion: boolean;
  total: number;
};

/** La ficha de un contacto (`admin_bot_contacto`). */
export type FichaContactoBot = {
  id: string;
  celular: string | null;
  nombre: string | null;
  canal_origen: string;
  primera_vez: string;
  ultima_vez: string;
  estado: EstadoContacto;
  vinculo: string | null;
  aviso_version: string | null;
  aviso_aceptado_en: string | null;
  aviso_canal: string | null;
  cupo: { con_plan: boolean; tope: number; usadas: number; periodo: "dia" | "total" };
  preguntas: number;
  cuenta: {
    email: string;
    nombre: string;
    celular: string | null;
    fincas: { id: string; nombre: string; rol: string; plan: string; estado: string }[];
  } | null;
  notas: { id: string; texto: string; autor_email: string; del_bot: boolean; created_at: string }[];
};

/** Resumen para las tarjetas de filtro (`admin_bot_resumen`). */
export type ResumenBot = { total: number; por_estado: Partial<Record<EstadoContacto, number>>; preguntas_hoy: number };

/** «Le quedan 3 de 5» / «Hoy lleva 4 de 15»: el cupo dicho como lo leería el superadmin. */
export function textoCupo(c: { con_plan: boolean; tope: number; usadas: number }): string {
  const usadas = Math.min(c.usadas, c.tope);
  return c.con_plan ? `Hoy lleva ${usadas} de ${c.tope} preguntas (con plan)` : `Lleva ${usadas} de ${c.tope} preguntas en total (sin plan)`;
}
