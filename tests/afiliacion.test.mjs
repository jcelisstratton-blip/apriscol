import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { comprobanteValido, MONTO_AFILIACION, TIPOS_COMPROBANTE } from "../lib/afiliacion.ts";

const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8");
const FINCA = "0b1c2d3e-4f50-4a6b-8c7d-9e0f1a2b3c4d";
const ARCHIVO = "11111111-2222-4333-8444-555555555555";

test("el comprobante solo vale en la carpeta de su propia finca y con un formato permitido", () => {
  assert.equal(comprobanteValido(`${FINCA}/${ARCHIVO}.jpg`, FINCA), true);
  assert.equal(comprobanteValido(`${FINCA}/${ARCHIVO}.pdf`, FINCA), true);
  assert.equal(comprobanteValido(`${FINCA}/${ARCHIVO}.svg`, FINCA), false);
  assert.equal(comprobanteValido(`${FINCA}/../${ARCHIVO}.jpg`, FINCA), false);
  assert.equal(comprobanteValido(`99999999-2222-4333-8444-555555555555/${ARCHIVO}.jpg`, FINCA), false);
  assert.equal(comprobanteValido(`${FINCA}/otra/${ARCHIVO}.jpg`, FINCA), false);
  assert.deepEqual(Object.values(TIPOS_COMPROBANTE).sort(), ["jpg", "pdf", "png", "webp"]);
  assert.equal(MONTO_AFILIACION, 20);
});

test("la base exige cada paso: nadie se autoactiva y las funciones no quedan abiertas a anon", () => {
  const sql = leer("supabase/migrations/20261210120000_afiliacion_federacion_correo_pago.sql");
  assert.match(sql, /alter table public\.afiliaciones_federacion enable row level security|enable row level security/);
  assert.match(sql, /revoke all on public\.afiliaciones_federacion from anon, authenticated/);
  // Las funciones de la cuenta y del equipo no se ofrecen a anon.
  for (const f of ["confirmar_correo_afiliado()", "enviar_comprobante_afiliacion(uuid, text)", "admin_listar_afiliaciones()", "admin_aprobar_afiliacion(uuid, numeric, text)", "admin_rechazar_afiliacion(uuid, text)"]) {
    assert.ok(sql.includes(`revoke execute on function public.${f} from public, anon;`), f);
  }
  // Todo security definer con search_path vacío.
  const codigo = sql.split(String.fromCharCode(10)).filter((l) => !l.trim().startsWith("--")).join(String.fromCharCode(10));
  const definer = codigo.match(/security definer/g) ?? [];
  const vacio = codigo.match(/security definer set search_path = ''/g) ?? [];
  assert.equal(definer.length, vacio.length);
  // Solo el superadmin aprueba, y aprobar usa el pago confirmado (queda en pagos y bitácora).
  assert.match(sql, /admin_aprobar_afiliacion[\s\S]*?es_admin_plataforma[\s\S]*?admin_confirmar_pago\(v_a\.finca_id, 'hacienda', 'mensual', 20/);
  // Un tercero lo reclama una sola cuenta, y solo con el correo verificado.
  assert.match(sql, /create unique index afiliaciones_federacion_tercero_uk[\s\S]*?where estado <> 'correo_pendiente'/);
  // El registro nunca falla ni cambia de respuesta según el correo.
  assert.match(sql, /exception when others then\s+null;/);
});

test("traer animales exige la afiliación aprobada y la tarifa ya no se puede pedir sola", () => {
  const sql = leer("supabase/migrations/20261210120200_traer_animales_exige_afiliacion_aprobada.sql");
  assert.match(sql, /a\.estado = 'aprobada' and a\.finca_id = p_finca/);
  assert.match(sql, /revoke execute on function public\.marcar_tarifa_afiliado\(uuid\) from public, anon, authenticated/);
  assert.doesNotMatch(leer("app/(app)/libro/actions.ts"), /marcar_tarifa_afiliado/);
});

test("el bucket de comprobantes es privado, sin SVG, y solo sube el propietario con el correo verificado", () => {
  const sql = leer("supabase/migrations/20261210120100_comprobantes_pago_bucket.sql");
  assert.match(sql, /'comprobantes-pago', 'comprobantes-pago', false, 5242880/);
  assert.doesNotMatch(sql, /svg/);
  assert.match(sql, /rol_en\(private\.carpeta_finca\(name\)\)\) = 'propietario'/);
  assert.match(sql, /a\.estado in \('correo_verificado', 'pago_enviado'\)/);
  assert.match(sql, /es_admin_plataforma/);
});

test("el registro responde igual con o sin afiliación y la casilla viaja en los datos del registro", () => {
  const acciones = leer("app/login/actions.ts");
  assert.match(acciones, /afiliado: "true"/);
  // Ninguna ramificación del mensaje depende de si el correo existe: solo de lo que la persona marcó.
  assert.doesNotMatch(acciones, /tercero|terceros/);
});
