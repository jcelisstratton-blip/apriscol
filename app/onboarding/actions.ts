"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { crearClienteServidor } from "@/lib/supabase/server";
import { obtenerContexto, obtenerUsuario } from "@/lib/contexto";
import { puedeAgregarFinca, puedeGestionar } from "@/lib/permisos";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import type { DatosAfiliadoFederacion, RolFinca } from "@/lib/tipos";
import { esMonedaValida } from "@/lib/moneda";
import { BUCKET_LOGOS, TIPOS_LOGO, rutaLogoValida } from "@/lib/logo-finca";
import { codigosUbicacion } from "@/lib/ubicacion";
import { destinoSeguro } from "@/lib/redireccion";
import { PLANES, rangoPlan } from "@/lib/planes";

export type EstadoFinca = { error?: string } | undefined;

const esquema = z.object({
  nombre: z.string().trim().min(2, "Ponle un nombre a tu finca.").max(120),
  departamento: z.string().trim().max(60).optional(),
  municipio: z.string().trim().max(80).optional(),
  vereda: z.string().trim().max(80).optional(),
  proposito: z.enum(["leche", "carne", "doble"]),
  moneda: z.string().refine(esMonedaValida, "Elige la moneda de tu finca."),
  especies: z.array(z.enum(["caprino", "ovino"])).min(1, "Elige al menos una especie."),
});

export async function crearFinca(_: EstadoFinca, form: FormData): Promise<EstadoFinca> {
  const user = await obtenerUsuario();
  const datos = esquema.safeParse({
    nombre: form.get("nombre"),
    departamento: form.get("departamento") || undefined,
    municipio: form.get("municipio") || undefined,
    vereda: form.get("vereda") || undefined,
    proposito: form.get("proposito"),
    moneda: form.get("moneda") || "COP",
    especies: form.getAll("especies"),
  });
  if (!datos.success) return { error: datos.error.issues[0]?.message };

  const supabase = await crearClienteServidor();
  const { data: membresias } = await supabase.from("finca_miembros").select("rol").eq("user_id", user.id);
  if (!puedeAgregarFinca((membresias ?? []).map((m) => m.rol as RolFinca))) return { error: "Solo el propietario o un administrador puede agregar otra finca." };
  const codigos = await codigosUbicacion(supabase, datos.data.departamento, datos.data.municipio);
  const { data, error } = await supabase
    .from("fincas")
    .insert({ ...datos.data, ...codigos, created_by: user.id })
    .select("id")
    .single();
  if (error || !data) return { error: mensajeAmigable(error?.message ?? "") };

  // El trigger deja la primera finca como activa; para las siguientes se marca aquí.
  await supabase.from("perfiles").update({ finca_activa_id: data.id }).eq("id", user.id);
  revalidatePath("/", "layout");
  // Afiliado a FEDEANCO con el correo ya verificado: primero el pago del primer mes (la finca arranca en Cría y el equipo la sube a Hacienda al aprobarlo).
  const { data: afiliacion } = await supabase.rpc("confirmar_correo_afiliado");
  if (afiliacion === "correo_verificado") redirect("/onboarding/afiliacion");
  // Quien eligió un plan superior a Cría lo pide ahora (solo hacia adelante; la base vuelve a comprobarlo): la pantalla del plan trae el pago por Nequi.
  const elegido = PLANES.find((p) => p.id === form.get("plan"));
  if (elegido && rangoPlan(elegido.id) > rangoPlan("cria")) redirect(`/mas/plan?elegido=${elegido.id}`);
  // Primero se elige cómo empezar (migrar desde Excel o de cero); «de cero» sigue al paso único de traer los animales del registro genealógico (solo la primera vez).
  redirect("/onboarding/empezar");
}

/**
 * El servidor arma la ruta del logo (<finca>/<uuid>.<ext>) y emite un permiso de subida de un solo uso. Además, la política de Storage solo deja
 * escribir en la carpeta de una finca que la persona gestiona (propietario o administrador).
 */
export async function prepararSubidaLogo(tipoMime: string): Promise<{ path: string; token: string } | { error: string }> {
  const { finca, rol } = await obtenerContexto();
  if (!puedeGestionar(rol)) return { error: "Solo el propietario o un administrador puede cambiar el logo de la finca." };
  const ext = TIPOS_LOGO[tipoMime];
  if (!ext) return { error: "Usa una imagen en formato JPG, PNG o WebP." };
  const path = `${finca.id}/${randomUUID()}.${ext}`;
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.storage.from(BUCKET_LOGOS).createSignedUploadUrl(path);
  if (error || !data) return { error: mensajeAmigable(error?.message ?? "No se pudo preparar la subida del logo.") };
  return { path: data.path, token: data.token };
}

/** Corrige los datos de la finca activa. Solo propietario o administrador. */
export async function editarFinca(_: EstadoFinca, form: FormData): Promise<EstadoFinca> {
  const { finca, rol } = await obtenerContexto();
  if (!puedeGestionar(rol)) return { error: "Solo el propietario o un administrador puede cambiar los datos de la finca." };
  const datos = esquema.safeParse({
    nombre: form.get("nombre"),
    departamento: form.get("departamento") || undefined,
    municipio: form.get("municipio") || undefined,
    vereda: form.get("vereda") || undefined,
    proposito: form.get("proposito"),
    moneda: form.get("moneda") || "COP",
    especies: form.getAll("especies"),
  });
  if (!datos.success) return { error: datos.error.issues[0]?.message };
  const d = datos.data;

  // Logo (opcional): vacío = sin logo. Una ruta nueva debe ser un archivo de ESTA finca (la base también lo exige).
  const logoNuevo = String(form.get("logo_path") ?? "").trim() || null;
  if (logoNuevo && !rutaLogoValida(logoNuevo, finca.id)) return { error: "El logo no es válido. Súbelo de nuevo." };

  // No se puede quitar una especie de la que todavía hay animales registrados (activos o dados de baja).
  const supabase = await crearClienteServidor();
  for (const quitada of finca.especies.filter((e) => !d.especies.includes(e))) {
    const { count } = await supabase
      .from("animales")
      .select("id", { count: "exact", head: true })
      .eq("finca_id", finca.id)
      .eq("especie", quitada)
      .is("deleted_at", null);
    if ((count ?? 0) > 0) {
      const nombre = quitada === "caprino" ? "cabras" : "ovejas";
      return { error: `No puedes quitar las ${nombre}: tienes ${count} animales de esa especie registrados.` };
    }
  }

  // El prefijo (solo afiliados a la federación) viaja únicamente si el formulario lo trae; los demás no lo ven ni lo cambian.
  const prefijoNuevo = form.has("prefijo") ? String(form.get("prefijo") ?? "").trim().toUpperCase() : undefined;
  if (prefijoNuevo !== undefined && !/^[A-Z0-9]{0,12}$/.test(prefijoNuevo)) return { error: "El prefijo no es válido." };
  // Solo puede ser uno de los prefijos del propio afiliado (la base los entrega solo a quien probó documento + microchip): nadie se atribuye el de otro criador.
  if (prefijoNuevo) {
    const { data: federacion } = await supabase.rpc("datos_afiliado_federacion");
    const propios = new Set(((federacion as DatosAfiliadoFederacion | null)?.prefijos ?? []).map((x) => x.prefijo?.toUpperCase()).filter(Boolean));
    if (!propios.has(prefijoNuevo)) return { error: "Ese prefijo no es uno de los tuyos en FEDEANCO." };
  }

  const codigos = await codigosUbicacion(supabase, d.departamento, d.municipio, finca.pais);
  const { error } = await supabase
    .from("fincas")
    .update({ ...(prefijoNuevo !== undefined ? { prefijo: prefijoNuevo || null } : {}), nombre: d.nombre, departamento: d.departamento ?? null, municipio: d.municipio ?? null, ...codigos, vereda: d.vereda ?? null, proposito: d.proposito, moneda: d.moneda, especies: d.especies, logo_path: logoNuevo })
    .eq("id", finca.id);
  if (error) return { error: mensajeAmigable(error.message) };

  // El logo anterior ya no se usa: se borra su archivo (si falla, queda un archivo suelto sin efecto).
  if (finca.logo_path && finca.logo_path !== logoNuevo) await supabase.storage.from(BUCKET_LOGOS).remove([finca.logo_path]);

  revalidatePath("/", "layout");
  // `siguiente` solo puede ser una ruta interna (el recorrido de afiliación sigue a «Tus datos»).
  redirect(destinoSeguro(form.get("siguiente"), "/mas?guardado=1"));
}

export async function cambiarFinca(fincaId: string): Promise<{ error?: string }> {
  const user = await obtenerUsuario();
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("perfiles").update({ finca_activa_id: fincaId }).eq("id", user.id);
  if (error) return { error: mensajeAmigable(error.message) };
  revalidatePath("/", "layout");
  return {};
}
