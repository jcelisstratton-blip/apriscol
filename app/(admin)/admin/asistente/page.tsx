import type { Metadata } from "next";
import { Aviso } from "@/components/Aviso";
import { Encabezado } from "@/components/Encabezado";
import { ListaContactosBot } from "@/components/ListaContactosBot";
import { crearClienteServidor } from "@/lib/supabase/server";
import { mensajeAmigable } from "@/lib/mensaje-amigable";

export const metadata: Metadata = { title: "Asistente" };

const num = (n: number) => n.toLocaleString("es-CO");

/** CRM del asistente de atención al cliente: quién le escribió, qué preguntó, qué le respondió y en qué va cada contacto. Solo el superadmin. */
export default async function PaginaAsistente() {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("admin_bot_resumen");
  const subtitulo = data ? `${num(data.preguntas_hoy)} ${data.preguntas_hoy === 1 ? "pregunta" : "preguntas"} hoy` : "Contactos del chat";

  return (
    <>
      <Encabezado titulo="Asistente" subtitulo={subtitulo} />
      {error || !data ? <Aviso tipo="error">{mensajeAmigable(error?.message ?? "No se pudo cargar el asistente.")}</Aviso> : <ListaContactosBot resumen={data} />}
    </>
  );
}
