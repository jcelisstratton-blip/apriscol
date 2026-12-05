import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Aviso } from "@/components/Aviso";
import { Encabezado } from "@/components/Encabezado";
import { FichaContactoBotVista } from "@/components/FichaContactoBotVista";
import { celularLegible, type FichaContactoBot } from "@/lib/asistente/crm";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { crearClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Contacto del asistente" };

const ID_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Un contacto del asistente a fondo: datos y cupo, cuenta vinculada, estado de seguimiento, notas y todas sus preguntas con las respuestas. */
export default async function PaginaContactoAsistente({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ID_UUID.test(id)) notFound();
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("admin_bot_contacto", { p_id: id });
  if (!error && !data) notFound();
  const c = data as FichaContactoBot | null;

  return (
    <>
      <Link href="/admin/asistente" className="-ml-2 mt-3 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-[0.9375rem] font-semibold text-musgo">
        <ChevronLeft className="size-5" strokeWidth={2} /> Contactos
      </Link>
      <Encabezado titulo={c ? celularLegible(c.celular) : "Contacto"} subtitulo={c?.nombre ?? c?.cuenta?.nombre ?? "Contacto del asistente"} />
      {error || !c ? <Aviso tipo="error">{mensajeAmigable(error?.message ?? "No se pudo cargar el contacto.")}</Aviso> : <FichaContactoBotVista c={c} />}
    </>
  );
}
