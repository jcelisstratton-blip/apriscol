import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { planQuePaga } from "../lib/planes.ts";
import { visibilidadMenu } from "../lib/menu.ts";
import { comprobanteValido, MONTO_AFILIACION, TIPOS_COMPROBANTE } from "../lib/afiliacion.ts";

const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8");
const PERSONA = "0b1c2d3e-4f50-4a6b-8c7d-9e0f1a2b3c4d";
const ARCHIVO = "11111111-2222-4333-8444-555555555555";

test("el comprobante solo vale en la carpeta de su propia cuenta (aún no hay finca) y con un formato permitido", () => {
  assert.equal(comprobanteValido(`${PERSONA}/${ARCHIVO}.jpg`, PERSONA), true);
  assert.equal(comprobanteValido(`${PERSONA}/${ARCHIVO}.pdf`, PERSONA), true);
  assert.equal(comprobanteValido(`${PERSONA}/${ARCHIVO}.svg`, PERSONA), false);
  assert.equal(comprobanteValido(`${PERSONA}/../${ARCHIVO}.jpg`, PERSONA), false);
  assert.equal(comprobanteValido(`99999999-2222-4333-8444-555555555555/${ARCHIVO}.jpg`, PERSONA), false);
  assert.equal(comprobanteValido(`${PERSONA}/otra/${ARCHIVO}.jpg`, PERSONA), false);
  assert.deepEqual(Object.values(TIPOS_COMPROBANTE).sort(), ["jpg", "pdf", "png", "webp"]);
  assert.equal(MONTO_AFILIACION, 20);
});

test("la base exige cada paso: nadie se autoactiva y las funciones no quedan abiertas a anon", () => {
  const sql = leer("supabase/migrations/20261210010502_afiliacion_federacion_correo_pago.sql");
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
  const sql = leer("supabase/migrations/20261210010547_traer_animales_exige_afiliacion_aprobada.sql");
  assert.match(sql, /a\.estado = 'aprobada' and a\.finca_id = p_finca/);
  assert.match(sql, /revoke execute on function public\.marcar_tarifa_afiliado\(uuid\) from public, anon, authenticated/);
  assert.doesNotMatch(leer("app/(app)/libro/actions.ts"), /marcar_tarifa_afiliado/);
});

test("el bucket de comprobantes es privado, sin SVG, y solo sube el propietario con el correo verificado", () => {
  const sql = leer("supabase/migrations/20261210010525_comprobantes_pago_bucket.sql");
  assert.match(sql, /'comprobantes-pago', 'comprobantes-pago', false, 5242880/);
  assert.doesNotMatch(sql, /svg/);
  assert.match(sql, /rol_en\(private\.carpeta_finca\(name\)\)\) = 'propietario'/);
  assert.match(sql, /a\.estado in \('correo_verificado', 'pago_enviado'\)/);
  assert.match(sql, /es_admin_plataforma/);
});

test("el registro responde igual con o sin afiliación y se deduce por el correo, sin casilla", () => {
  const acciones = leer("app/login/actions.ts");
  assert.doesNotMatch(acciones, /afiliado: |"afiliado"/, "ni casilla ni datos de afiliado en el registro");
  assert.doesNotMatch(acciones, /tercero|terceros/);
  assert.doesNotMatch(leer("components/FormAuth.tsx"), /Soy afiliado|name="afiliado"/);
  const sql = leer("supabase/migrations/20261210160718_afiliacion_al_registrarse_por_correo.sql");
  assert.match(sql, /tercero_afiliado_libre\(new\.email\)/);
  assert.doesNotMatch(sql.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n"), /raw_user_meta_data/);
  assert.match(leer("app/auth/confirm/route.ts"), /!next\.startsWith\("\/invitacion"\)/);
});


test("el pago va antes de la finca: el comprobante sube a la carpeta de la persona y aprobar crea la finca", () => {
  const a = leer("supabase/migrations/20261210014426_afiliacion_pago_antes_de_finca.sql");
  const b = leer("supabase/migrations/20261210014635_afiliacion_pago_funciones.sql");
  assert.ok(a.includes("(storage.foldername(name))[1] = (select auth.uid())::text"));
  assert.ok(a.includes("a.estado in ('correo_verificado', 'pago_enviado')"));
  assert.ok(a.includes("estado <> 'aprobada' or finca_id is not null"), "aprobada siempre tiene finca");
  assert.ok(b.includes("revoke execute on function public.enviar_comprobante_afiliacion(text) from public, anon;"));
  assert.ok(b.includes("revoke execute on function public.datos_afiliado_federacion() from public, anon;"));
  assert.ok(b.includes("revoke execute on function private.prefijos_del_tercero(uuid) from public, anon, authenticated;"));
  // Aprobar: solo el superadmin; crea la finca con el nombre del criadero si no tiene una; el pago queda confirmado.
  assert.match(b, /admin_aprobar_afiliacion[\s\S]*?es_admin_plataforma[\s\S]*?insert into public\.fincas[\s\S]*?admin_confirmar_pago\(v_finca, 'hacienda', 'mensual', 20/);
  // Los datos de FEDEANCO solo salen tras probar documento + microchip, y el prefijo del libro genealógico va primero.
  assert.ok(b.includes("datos_verificados_en is not null"));
  assert.ok(b.includes("order by 6 desc"));
  const codigo = (x) => x.split(String.fromCharCode(10)).filter((l) => !l.trim().startsWith("--")).join(String.fromCharCode(10));
  for (const sql of [codigo(a), codigo(b)]) {
    assert.equal((sql.match(/security definer/g) ?? []).length, (sql.match(/security definer set search_path = ''/g) ?? []).length);
  }
  const c = leer("supabase/migrations/20261210014651_traer_animales_anota_verificacion.sql");
  assert.ok(c.includes("set datos_verificados_en = coalesce(datos_verificados_en, now())"));
  assert.ok(c.includes("a.estado = 'aprobada' and a.finca_id = p_finca"), "sigue exigiendo la afiliación aprobada");
});

test("quien inicia sesión sin finca cae en la afiliación, y la pantalla de pago no exige finca", () => {
  assert.match(leer("lib/contexto.ts"), /afiliaciones_federacion[\s\S]*?\/onboarding\/afiliacion/);
  const pagina = leer("app/onboarding/afiliacion/page.tsx");
  assert.doesNotMatch(pagina, /obtenerContexto/);
  assert.doesNotMatch(leer("app/onboarding/afiliacion/actions.ts"), /obtenerContexto/);
  assert.match(leer("app/(app)/layout.tsx"), /estado", "aprobada"[\s\S]*?\/onboarding\/animales/);
});

test("los nombres de la federación se igualan con las listas de la app sin mirar mayúsculas, tildes ni puntuación", async () => {
  const { igualarNombre } = await import("../lib/ubicacion-nombres.ts");
  const { DEPARTAMENTOS } = await import("../lib/colombia.ts");
  assert.equal(igualarNombre(DEPARTAMENTOS, "ANTIOQUIA"), "Antioquia");
  assert.equal(igualarNombre(DEPARTAMENTOS, "BOGOTÁ, D.C."), "Bogotá D.C.");
  assert.equal(igualarNombre(DEPARTAMENTOS, "Atlantida"), "", "sin coincidencia se pide, no se inventa");
  assert.equal(igualarNombre(DEPARTAMENTOS, null), "");
});

test("al probar documento + microchip, los datos de FEDEANCO se guardan (solo lo vacío) en el perfil y en la finca", () => {
  assert.match(leer("app/(app)/libro/actions.ts"), /encontrado\)[\s\S]*?aplicarDatosFederacion\(supabase, user\.id, finca, perfil\)/);
  const f = leer("lib/datos-federacion.ts");
  assert.ok(f.includes('rpc("datos_afiliado_federacion")'), "lee de la función que niega sin la prueba");
  assert.ok(f.includes("vacio(perfil?.nombre)") && f.includes("vacio(finca.vereda)"), "nunca pisa lo que la persona ya escribió");
  assert.ok(f.includes("d.prefijos[0]"), "el criadero del libro genealógico va primero");
});

test("«Mis datos» y «Datos de la finca» traen lo de FEDEANCO si aún no hay nada propio, y Hoy no ofrece «Trae tu finca» a quien llegó por la federación", () => {
  assert.ok(leer("app/(app)/mas/datos/page.tsx").includes("aplicarDatosFederacion("));
  assert.ok(leer("app/(app)/mas/finca/page.tsx").includes("aplicarDatosFederacion("));
  const f = leer("lib/datos-federacion.ts");
  assert.ok(f.includes("personaVacia &&") && f.includes("p && fincaVacia"), "no se los vuelve a poner si la persona los borra");
  assert.match(leer("app/(app)/page.tsx"), /porFederacion[\s\S]*?!porFederacion && puedeEscribir/);
});

test("los nombres reales de la federación se reconocen en las listas de la app (Boyacá / El Cocuy)", async () => {
  const { igualarNombre } = await import("../lib/ubicacion-nombres.ts");
  const { DEPARTAMENTOS } = await import("../lib/colombia.ts");
  const { municipiosDe } = await import("../lib/municipios.ts");
  const d = igualarNombre(DEPARTAMENTOS, "BOYACÁ");
  assert.equal(d, "Boyacá");
  assert.equal(igualarNombre(municipiosDe(d), "EL COCUY"), "El Cocuy");
});

test("«Mis datos» muestra lo informativo de la federación, «Datos de la finca» lista los prefijos y la moneda ya no se pregunta", () => {
  const sql = leer("supabase/migrations/20261210034021_mis_datos_url_y_datos_federacion_completos.sql");
  for (const campo of ["'documento_tipo'", "'documento'", "'correo'", "'url'", "'fecha_ingreso'"]) assert.ok(sql.includes(campo), campo);
  assert.ok(sql.includes("search_path = ''"));
  const datos = leer("app/(app)/mas/datos/page.tsx");
  for (const t of ["Tipo de identificación", "Número de identificación", "Correo", "Fecha de ingreso a la federación"]) assert.ok(datos.includes(t), t);
  assert.ok(leer("app/(app)/mas/finca/page.tsx").includes("Fecha de asignación del prefijo"));
  const form = leer("components/FormFinca.tsx");
  assert.ok(form.includes("Nombre de la finca o criadero") && form.includes("Vereda o dirección"));
  assert.ok(!form.includes('etiqueta="Moneda"') && form.includes('name="moneda"'), "la moneda se conserva pero no se pregunta");
});

test("los prefijos del afiliado salen sin repetir: el asignado y los tres que pidió, el del libro genealógico primero, en una lista de selección", () => {
  const sql = leer("supabase/migrations/20261210035528_fincas_prefijo_y_prefijos_del_afiliado.sql");
  for (const c of ["f.prefijo, 1", "f.prefijo_solicitado1, 2", "f.prefijo_solicitado2, 3", "f.prefijo_solicitado3, 4", "distinct on (c.pref)", "order by x.en_libro desc, x.asignado desc"]) assert.ok(sql.includes(c), c);
  assert.ok(sql.includes("revoke execute on function private.prefijos_del_afiliado(uuid) from public, anon, authenticated;"));
  const form = leer("components/FormFinca.tsx");
  assert.ok(form.includes('nombre="prefijo"') && form.includes("Selector"));
  assert.ok(leer("app/onboarding/actions.ts").includes('form.has("prefijo")'), "solo los afiliados (que ven el campo) lo cambian");
  assert.ok(leer("app/onboarding/actions.ts").includes('rpc("datos_afiliado_federacion")'), "el prefijo tiene que ser uno de los del propio afiliado");
});

test("cuentas anteriores: se vinculan con documento + microchip y la base lo exige", () => {
  const sql = readFileSync(new URL("../supabase/migrations/20261210042115_vinculo_federacion_cuentas_existentes.sql", import.meta.url), "utf8");
  assert.match(sql, /vincular_datos_federacion/);
  assert.match(sql, /intentos_reclamo/);
  assert.match(sql, /enable row level security/);
  assert.match(sql, /revoke execute on function public\.vincular_datos_federacion[^;]*from public, anon/);
  const acciones = readFileSync(new URL("../app/(app)/libro/actions.ts", import.meta.url), "utf8");
  assert.match(acciones, /vincularFederacion/);
  assert.match(acciones, /alVincular: true/);
  for (const pagina of ["datos", "finca"]) {
    const t = readFileSync(new URL(`../app/(app)/mas/${pagina}/page.tsx`, import.meta.url), "utf8");
    assert.match(t, /FormVincularFederacion/);
  }
});

test("las funciones viejas de la afiliación se quitaron y nada las llama", () => {
  const sql = leer("supabase/migrations/20261210044548_quitar_funciones_afiliacion_viejas.sql");
  assert.match(sql, /drop function if exists public\.enviar_comprobante_afiliacion\(uuid, text\)/);
  assert.match(sql, /drop function if exists private\.prefijos_del_tercero\(uuid\)/);
  assert.ok(!leer("supabase/migrations/20261210044535_aprobar_afiliacion_usa_prefijos_del_afiliado.sql").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n").includes("prefijos_del_tercero"));
  assert.ok(!leer("app/onboarding/afiliacion/actions.ts").includes("p_finca"), "el comprobante ya no se liga a una finca");
});

test("quien no es afiliado elige su plan antes de crear la finca y, si pide uno superior, la app lo lleva a pedirlo", () => {
  const pagina = leer("app/onboarding/page.tsx");
  assert.match(pagina, /redirect\(soportes\?\.length \? "\/onboarding\/afiliarme" : "\/onboarding\/plan"\)/);
  const plan = leer("app/onboarding/plan/page.tsx");
  assert.match(plan, /prefijoPlan="\/onboarding\?plan="/);
  assert.ok(plan.includes("<TarjetaSalir"), "la pantalla de elegir plan tiene su tarjeta Salir");
  assert.match(leer("components/TarjetaSalir.tsx"), /cerrarSesion/, "Salir cierra la sesión (y cerrarSesion lleva a /login)");
  assert.ok(plan.includes("<Planes"), "ofrece los cuatro planes con el mismo componente de la pantalla de entrada");
  const acciones = leer("app/onboarding/actions.ts");
  assert.match(acciones, /rangoPlan\(elegido\.id\) > rangoPlan\("cria"\)\) redirect\(`\/mas\/plan\?elegido=/);
  // El afiliado no pasa por aquí: va al pago (la base y el contexto lo mandan a /onboarding/afiliacion).
  assert.ok(acciones.indexOf('redirect("/onboarding/afiliacion")') < acciones.indexOf("elegido.id"), "el afiliado va primero al pago");
  assert.match(leer("components/FormFinca.tsx"), /name="plan"/);
});

test("«Afiliarme a FEDEANCO» muestra el valor y la cuenta que salen de la base, sin nada quemado en el código", () => {
  const pagina = leer("app/onboarding/afiliarme/page.tsx");
  assert.ok(pagina.includes('from("tarifas_afiliacion")') && pagina.includes('from("cuentas_pago_fedeanco")'), "lee la tarifa y la cuenta de la base");
  assert.match(pagina, /\.eq\("activa", true\)/, "solo la cuenta activa");
  assert.ok(!/03386803411|127000/.test(pagina + leer("lib/afiliacion.ts")), "ni la cuenta ni el valor van escritos en el código");
});

test("«Afiliarme a FEDEANCO» deja adjuntar el soporte de pago y lo registra con la función de la base", () => {
  const pagina = leer("app/onboarding/afiliarme/page.tsx");
  assert.ok(pagina.includes("<FormComprobante") && pagina.includes("enviarSoporteAfiliacion"), "la pantalla ofrece adjuntar el soporte");
  assert.match(leer("app/onboarding/afiliarme/actions.ts"), /rpc\("enviar_soporte_afiliacion"/);
  assert.match(leer("app/onboarding/afiliarme/actions.ts"), /comprobanteValido\(ruta, user\.id\)/, "el servidor vuelve a validar la ruta");
});

test("soporte de afiliación: un pago enviado o aprobado no se vuelve a cobrar", async () => {
  const { estadoSoporte } = await import("../lib/afiliacion.ts");
  assert.equal(estadoSoporte([]), null);
  assert.equal(estadoSoporte(null), null);
  assert.equal(estadoSoporte([{ estado: "enviado" }]).estado, "enviado");
  // Un aprobado manda aunque después haya otro envío.
  assert.equal(estadoSoporte([{ estado: "enviado" }, { estado: "aprobado" }]).estado, "aprobado");
  assert.deepEqual(estadoSoporte([{ estado: "rechazado", motivo_rechazo: "ilegible" }]), { estado: "rechazado", motivo: "ilegible" });
});

test("afiliado nuevo: con el soporte en revisión no se cobra de nuevo, y aprobado sigue a sus datos", () => {
  const pagina = leer("app/onboarding/afiliarme/page.tsx");
  assert.match(pagina, /estado === "aprobado"\) redirect\("\/onboarding\/afiliarme\/datos"\)/);
  assert.ok(pagina.indexOf("enRevision ? (") < pagina.indexOf("<PagoTransferencia"), "el cobro solo aparece en la rama sin envío o rechazado");
  assert.match(leer("app/onboarding/afiliarme/actions.ts"), /if \(!id\) return \{ ok: false/, "documento repetido: la base devuelve null");
});

test("afiliado nuevo: los pasos van en orden", async () => {
  const { pasoSiguiente } = await import("../lib/afiliado-nuevo.ts");
  assert.equal(pasoSiguiente(null), "persona");
  assert.equal(pasoSiguiente({ tercero: {}, criadero: null, inventario: null }), "criadero");
  assert.equal(pasoSiguiente({ tercero: {}, criadero: {}, inventario: null }), "inventario");
  assert.equal(pasoSiguiente({ tercero: {}, criadero: {}, inventario: {} }), null);
});

test("afiliado nuevo: cada paso tiene «Volver» al login y el inventario ofrece cabras y ovejas con selección múltiple", () => {
  assert.match(leer("app/onboarding/afiliarme/datos/page.tsx"), /<BotonVolverLogin \/>/);
  assert.match(leer("components/BotonVolverLogin.tsx"), /action=\{cerrarSesion\}/);
  const form = leer("components/FormInventarioAfiliado.tsx");
  assert.match(form, /aria-pressed=\{elegidas\.includes\(r\.id\)\}/);
  const grupos = leer("lib/afiliado-nuevo.ts");
  assert.ok(grupos.includes('especie: "caprino"') && grupos.includes('especie: "ovino"'));
});

test("afiliado nuevo: el prefijo lo asigna la base (4 letras, sin repetir) y «Volver» va al paso anterior", () => {
  const sql = leer("supabase/migrations/20261212061131_afiliado_prefijo_automatico.sql");
  assert.match(sql, /generate_series\(1, 4\)/);
  assert.match(sql, /where upper\(btrim\(p\.prefijo\)\) = v_prefijo/);
  assert.ok(!leer("components/FormCriaderoAfiliado.tsx").includes('name="prefijo'), "ya no se piden prefijos");
  const datos = leer("app/onboarding/afiliarme/datos/page.tsx");
  assert.match(datos, /paso === "persona" \? \(\s*<BotonVolverLogin \/>/);
  assert.match(datos, /paso === "persona" && tieneFinca/);
  assert.match(datos, /PASOS_AFILIADO_NUEVO\.indexOf\(paso\) - 1/);
});

test("consecutivos: se piden con la función de la base y el afiliado nuevo cuenta como afiliado", () => {
  const sql = leer("supabase/migrations/20261212063437_consecutivos_del_afiliado.sql");
  assert.match(sql, /private\.soporte_afiliacion_aprobado\(\)\)\)/);
  assert.match(sql, /revoke execute on function public\.mis_consecutivos\(\) from public, anon;/);
  assert.match(leer("app/(app)/mas/consecutivos/actions.ts"), /rpc\("solicitar_consecutivos"/);
  assert.match(leer("supabase/migrations/20261212070231_consecutivos_con_soporte_y_tarifa_afiliado.sql"), /Adjunta el documento soporte\./);
  assert.match(leer("lib/menu.ts"), /href: "\/mas\/consecutivos"/);
});

test("afiliado nuevo con sus datos completos: no elige plan, se le crea la finca y entra a la app", () => {
  for (const archivo of ["lib/contexto.ts", "app/onboarding/plan/page.tsx", "app/onboarding/afiliarme/datos/page.tsx"]) assert.ok(leer(archivo).includes("/onboarding/afiliarme/entrar"), archivo);
  assert.match(leer("components/FormInventarioAfiliado.tsx"), /router\.push\(r\.destino \?\? "\/"\)/);
  const sql = leer("supabase/migrations/20261212064459_afiliado_nuevo_crea_su_finca.sql");
  assert.match(sql, /if v_finca is not null then return v_finca; end if;/);
  assert.match(sql, /revoke execute on function public\.crear_mi_finca_afiliado\(text, text\) from public, anon;/);
});

test("nacimiento: al guardar se muestra «Solicitar CRG» o «Afiliarse a FEDEANCO», con el mismo recorrido de los planes", () => {
  assert.match(leer("app/(app)/reproduccion/actions.ts"), /reproduccion\/partos\/\$\{partoId\}\?guardado=1&nuevo=1/);
  assert.match(leer("app/(app)/reproduccion/partos/[id]/page.tsx"), /nuevo === "1"/);
  assert.match(leer("components/SolicitarCrg.tsx"), /\$\{RUTA_AFILIARME\}\?volver=/);
  assert.match(leer("app/onboarding/afiliarme/page.tsx"), /destinoSeguro\(volver, "\/"\)/);
});

test("plan del afiliado: es el de afiliado, no se cambia, y al terminar sus datos se le lleva a pagarlo", () => {
  assert.equal(planQuePaga("cria", "afiliado_fedeanco"), "hacienda");
  assert.equal(planQuePaga("cria", "estandar"), "cria");
  assert.equal(visibilidadMenu("propietario", "cria", [], "afiliado_fedeanco").planMejorable, false);
  assert.equal(visibilidadMenu("propietario", "cria").planMejorable, true);
  assert.match(leer("lib/finca-afiliado.ts"), /solicitar_renovacion_plan/);
  assert.match(leer("app/(app)/mas/plan/page.tsx"), /afiliado \? \(\s*<>\s*<PlanAfiliado/);
});
