"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { obtenerUsuario } from "@/lib/contexto";
import { crearClienteServidor } from "@/lib/supabase/server";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { normalizarCelular } from "@/lib/asistente/crm";

export type ResultadoDatos = { ok: true } | { ok: false; error: string };

const esquema = z.object({
  nombre: z.string().trim().max(120),
  telefono: z.string().trim().max(25),
  direccion: z.string().trim().max(200),
  departamento: z.string().trim().max(60),
  municipio: z.string().trim().max(80),
  profesion: z.string().trim().max(80),
  url: z.string().trim().max(200),
});

/**
 * Guarda los datos personales de la cuenta («Mis datos»). Lo vacío se borra: nunca se conserva el valor anterior en silencio. El celular se guarda
 * normalizado («+573001234567») para que el asistente de atención reconozca a la persona.
 */
export async function guardarMisDatos(form: FormData): Promise<ResultadoDatos> {
  const user = await obtenerUsuario();
  const d = esquema.safeParse(Object.fromEntries(["nombre", "telefono", "direccion", "departamento", "municipio", "profesion", "url"].map((k) => [k, String(form.get(k) ?? "")])));
  if (!d.success) return { ok: false, error: "Revisa los datos: alguno es demasiado largo." };
  if (d.data.url && !/^https?:\/\/\S+\.\S+$/i.test(d.data.url)) return { ok: false, error: "Escribe la dirección web completa, por ejemplo https://mifinca.co." };
  const celular = d.data.telefono ? normalizarCelular(d.data.telefono) : null;
  if (d.data.telefono && !celular) return { ok: false, error: "Escribe un celular válido, por ejemplo 300 123 4567. Si es de otro país, empieza con + y el indicativo." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from("perfiles")
    .update({
      nombre: d.data.nombre || null,
      telefono: celular,
      direccion: d.data.direccion || null,
      departamento: d.data.departamento || null,
      municipio: d.data.municipio || null,
      profesion: d.data.profesion || null,
      url: d.data.url || null,
    })
    .eq("id", user.id);
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  revalidatePath("/", "layout");
  return { ok: true };
}
