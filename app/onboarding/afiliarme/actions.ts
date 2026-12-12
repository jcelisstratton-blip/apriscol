"use server";

import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { obtenerUsuario } from "@/lib/contexto";
import { crearFincaDelAfiliado } from "@/lib/finca-afiliado";
import { mensajeAmigable } from "@/lib/mensaje-amigable";
import { comprobanteValido } from "@/lib/afiliacion";
import { CLAVES_INVENTARIO } from "@/lib/afiliado-nuevo";
import { normalizarCelular } from "@/lib/asistente/crm";
import { leerNumero } from "@/lib/numeros";
import { codigosUbicacion } from "@/lib/ubicacion";
import type { EstadoEnvio } from "@/app/onboarding/afiliacion/actions";

/** Registra el soporte de pago subido por quien pide afiliarse a FEDEANCO sin estar en terceros (la base comprueba que el archivo exista en su carpeta). */
export async function enviarSoporteAfiliacion(ruta: string): Promise<EstadoEnvio> {
  const user = await obtenerUsuario();
  if (!comprobanteValido(ruta, user.id)) return { ok: false, error: "El soporte no es válido. Súbelo de nuevo." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("enviar_soporte_afiliacion", { p_ruta: ruta });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  revalidatePath("/onboarding/afiliarme");
  return { ok: true };
}

/** ¿El equipo ya aprobó el soporte de pago de quien llama? (la base lo lee con su sesión). */
export async function consultarSoporte(): Promise<{ aprobado: boolean }> {
  const user = await obtenerUsuario();
  const supabase = await crearClienteServidor();
  const { data } = await supabase.from("solicitudes_afiliacion_soporte").select("estado").eq("user_id", user.id).eq("estado", "aprobado").limit(1);
  return { aprobado: (data ?? []).length > 0 };
}

export type ResultadoPaso = { ok: true; destino?: string } | { ok: false; error: string };
const texto = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/** Paso 1: la persona como tercero de la federación (con fecha y lugar de nacimiento). El documento queda fijo después de crearlo. */
export async function guardarDatosAfiliadoNuevo(form: FormData): Promise<ResultadoPaso> {
  await obtenerUsuario();
  const celular = texto(form, "telefono") ? normalizarCelular(texto(form, "telefono")) : null;
  if (texto(form, "telefono") && !celular) return { ok: false, error: "Escribe un celular válido, por ejemplo 300 123 4567." };
  const url = texto(form, "url");
  if (url && !/^https?:\/\/\S+\.\S+$/i.test(url)) return { ok: false, error: "Escribe la dirección web completa, por ejemplo https://mifinca.co." };
  const nacimiento = texto(form, "fecha_nacimiento");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nacimiento)) return { ok: false, error: "Escribe tu fecha de nacimiento." };
  const supabase = await crearClienteServidor();
  const ubic = await codigosUbicacion(supabase, texto(form, "departamento"), texto(form, "municipio"));
  const { data: id, error } = await supabase.rpc("guardar_mis_datos_afiliado", {
    p_documento_tipo: texto(form, "documento_tipo"),
    p_documento: texto(form, "documento"),
    p_nombre: texto(form, "nombre"),
    p_telefonos: celular ?? "",
    p_direccion: texto(form, "direccion").slice(0, 200),
    p_departamento_dane: ubic.departamento_dane ?? "",
    p_municipio_dane: ubic.municipio_dane ?? "",
    p_profesion: texto(form, "profesion").slice(0, 80),
    p_url: url.slice(0, 200),
    p_fecha_nacimiento: nacimiento,
    p_lugar_nacimiento: texto(form, "lugar_nacimiento").slice(0, 120),
  });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  // null = el documento ya está en la federación (la base anota el intento; no dice de quién es).
  if (!id) return { ok: false, error: "No pudimos registrar ese documento. Si ya estás en la federación, trae tus animales con tu documento y el microchip de uno de ellos." };
  revalidatePath("/onboarding/afiliarme/datos");
  return { ok: true };
}

/** Paso 2: el criadero. El prefijo lo asigna la base al enviar el inventario (los parámetros p_prefijo* quedan vacíos). */
export async function guardarCriaderoAfiliado(form: FormData): Promise<ResultadoPaso> {
  await obtenerUsuario();
  const supabase = await crearClienteServidor();
  const ubic = await codigosUbicacion(supabase, texto(form, "departamento"), texto(form, "municipio"));
  const { error } = await supabase.rpc("guardar_mi_criadero_afiliado", {
    p_criadero: texto(form, "criadero").slice(0, 120),
    p_departamento_dane: ubic.departamento_dane ?? "",
    p_municipio_dane: ubic.municipio_dane ?? "",
    p_direccion: texto(form, "direccion").slice(0, 200),
    p_prefijo1: "",
    p_prefijo2: "",
    p_prefijo3: "",
  });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  revalidatePath("/onboarding/afiliarme/datos");
  return { ok: true };
}

/** Paso 3: razas que tiene y cuántos animales de cada categoría (números a la colombiana). */
export async function guardarInventarioAfiliado(form: FormData): Promise<ResultadoPaso> {
  await obtenerUsuario();
  const cantidades: Record<string, number> = {};
  for (const k of CLAVES_INVENTARIO) {
    const t = texto(form, k);
    const n = t ? leerNumero(t) : 0;
    if (n === null || !Number.isInteger(n) || n < 0 || n > 100000) return { ok: false, error: "Las cantidades son números enteros, de 0 en adelante." };
    cantidades[k] = n;
  }
  const razas = texto(form, "razas").split(",").map((x) => Number(x)).filter((n) => Number.isInteger(n) && n > 0);
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("guardar_inventario_inicial_afiliado", { p_razas: razas, p_cantidades: cantidades });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  // Con toda la información guardada, su finca queda lista y entra a la app.
  const { error: sinFinca, destino } = await crearFincaDelAfiliado(supabase);
  if (sinFinca) return { ok: false, error: sinFinca };
  revalidatePath("/", "layout");
  return { ok: true, destino };
}
