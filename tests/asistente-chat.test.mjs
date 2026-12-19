import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { atender, cupoVisible } from "../lib/asistente/atender.ts";
import { AVISO_VERSION } from "../lib/asistente/aviso.ts";
import {
  CORREO_SOPORTE,
  EntradaChat,
  MARCA_PERSONA,
  MAX_PREGUNTA,
  MENSAJE_ERROR,
  chatVisibleEn,
  limpiarTexto,
  mensajeTope,
  mensajeTopeGenerico,
  partirEnParrafos,
  separarMarcaPersona,
  separarMarcaVideo,
  textoRestantes,
} from "../lib/asistente/chat.ts";
import { armarDatosVivos, limpiarReglamento, textoPlano, videoPorNumero, videosParaIA } from "../lib/asistente/datos.ts";
import { proveedorWebhook, urlWebhookValida } from "../lib/asistente/ia.ts";
import { crearLimiteCelulares, crearLimiteMensajes, ipDe, origenPermitido } from "../lib/asistente/limite.ts";
import { TOPE_ADMINISTRADOR, TOPE_CON_PLAN_DIA, TOPE_SIN_PLAN, normalizarCelular } from "../lib/asistente/crm.ts";

const U1 = "11111111-1111-4111-8111-111111111111";
const U2 = "22222222-2222-4222-8222-222222222222";
const CONV = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const cuenta = (n) => `0000000${n}-0000-4000-8000-000000000000`;

/**
 * Una base de mentira en memoria que se porta como las funciones `bot_*` (mismas reglas que la migración: cupo de 5 en total sin plan, 15 al día con plan,
 * las `error` no cuentan, idempotencia por `client_request_id`, el celular se completa en el contacto).
 */
function mundo({ planes = new Set(), perfiles = new Map(), ia, admins = new Set() } = {}) {
  const contactos = [];
  const mensajes = [];
  const notas = [];
  const llamadasIA = [];
  const estadoJson = (c) => {
    const con_plan = c.user_id ? planes.has(c.user_id) : false;
    const tope = c.user_id && admins.has(c.user_id) ? TOPE_ADMINISTRADOR : con_plan ? TOPE_CON_PLAN_DIA : TOPE_SIN_PLAN;
    const usadas = mensajes.filter((m) => m.contacto === c.id && (m.resultado === "respondida" || m.resultado === "pendiente")).length;
    return { contacto_id: c.id, estado: c.estado, con_plan, tope, usadas, restantes: Math.max(tope - usadas, 0), periodo: con_plan ? "dia" : "total", tiene_celular: c.celular !== null, aviso_version: c.aviso };
  };
  const deps = {
    ia: {
      async responder(p) {
        llamadasIA.push(p);
        return ia ? ia(p) : { texto: `Respuesta a: ${p.pregunta}`, pasarAPersona: false };
      },
    },
    async identificar({ celular, userId, avisoVersion }) {
      if (!celular && !userId) throw new Error("Falta el celular.");
      let c = userId ? contactos.find((x) => x.user_id === userId) : null;
      const celPerfil = userId ? (perfiles.get(userId) ?? null) : null;
      const cel = celular ?? celPerfil;
      if (!c && cel) c = contactos.find((x) => x.celular === cel && (!userId || !x.user_id || x.user_id === userId));
      if (!c) {
        // Sin sesión se busca una cuenta con ese celular en su perfil (como `bot_identificar`).
        const dePerfil = !userId && cel ? ([...perfiles].find(([, t]) => t === cel)?.[0] ?? null) : null;
        c = { id: cuenta(contactos.length + 1), celular: cel, user_id: userId ?? dePerfil, estado: "nuevo", aviso: avisoVersion };
        contactos.push(c);
      } else {
        if (!c.celular && cel) c.celular = cel;
        if (avisoVersion) c.aviso = avisoVersion;
      }
      return estadoJson(c);
    },
    async reservarPregunta({ contactoId, pregunta, clientRequestId, conversacion }) {
      const c = contactos.find((x) => x.id === contactoId);
      const previo = mensajes.find((m) => m.contacto === contactoId && m.crid === clientRequestId);
      if (previo) return { ...estadoJson(c), mensaje_id: previo.id, permitida: ["pendiente", "respondida"].includes(previo.resultado), repetida: true };
      const e = estadoJson(c);
      const permitida = e.usadas < e.tope;
      const m = { id: `m${mensajes.length + 1}`, contacto: contactoId, conversacion, pregunta, crid: clientRequestId, resultado: permitida ? "pendiente" : "sin_cupo", respuesta: null };
      mensajes.push(m);
      if (c.estado === "nuevo") c.estado = "en_conversacion";
      return { ...estadoJson(c), mensaje_id: m.id, permitida, repetida: false };
    },
    async guardarRespuesta(id, respuesta, error) {
      const m = mensajes.find((x) => x.id === id);
      if (!m || m.resultado !== "pendiente") return false;
      m.respuesta = error ? null : respuesta;
      m.resultado = !error && respuesta ? "respondida" : "error";
      return true;
    },
    async pasarAPersona(contactoId, motivo) {
      contactos.find((x) => x.id === contactoId).estado = "con_persona";
      notas.push({ contactoId, motivo });
    },
  };
  return { deps, contactos, mensajes, notas, llamadasIA };
}

let n = 0;
const pregunta = (mensaje, extra = {}) => EntradaChat.parse({ accion: "preguntar", mensaje, conversacion: CONV, idPeticion: `bbbbbbbb-bbbb-4bbb-8bbb-${String(++n).padStart(12, "0")}`, ...extra });

test("Chat: la entrada se valida (uuid, largo, acción) y el servidor nunca acepta un userId del navegador", () => {
  assert.ok(EntradaChat.safeParse({ accion: "preguntar", mensaje: "hola", conversacion: CONV, idPeticion: CONV }).success);
  assert.equal(EntradaChat.safeParse({ accion: "preguntar", mensaje: "   ", conversacion: CONV, idPeticion: CONV }).success, false);
  assert.equal(EntradaChat.safeParse({ accion: "preguntar", mensaje: "x".repeat(MAX_PREGUNTA + 1), conversacion: CONV, idPeticion: CONV }).success, false);
  assert.equal(EntradaChat.safeParse({ accion: "preguntar", mensaje: "hola", conversacion: "no-es-uuid", idPeticion: CONV }).success, false);
  assert.equal(EntradaChat.safeParse({ accion: "otra", conversacion: CONV, idPeticion: CONV }).success, false);
  assert.equal(EntradaChat.safeParse({ accion: "preguntar", mensaje: "hola", conversacion: CONV, idPeticion: CONV, historial: Array(30).fill({ rol: "usuario", texto: "a" }) }).success, false);
  assert.equal(EntradaChat.safeParse({ accion: "preguntar", mensaje: "hola", conversacion: CONV, idPeticion: CONV, historial: [{ rol: "sistema", texto: "a" }] }).success, false);
  // Un `userId` que mande el navegador se descarta: el esquema no lo conoce.
  const ok = EntradaChat.parse({ accion: "preguntar", mensaje: "hola", conversacion: CONV, idPeticion: CONV, userId: U1, user_id: U1 });
  assert.equal("userId" in ok, false);
  assert.equal("user_id" in ok, false);
  // Caracteres de control (el NUL rompería la base) fuera.
  assert.equal(EntradaChat.parse({ accion: "preguntar", mensaje: "ho\u0000la\r\n", conversacion: CONV, idPeticion: CONV }).mensaje, "hola");
  assert.equal(limpiarTexto("  a\u0007b\r\nc "), "ab\nc");
});

test("Chat: sin sesión ni celular pide el celular y no toca la base ni la IA", async () => {
  const w = mundo();
  assert.deepEqual(await atender(pregunta("hola"), null, w.deps), { estado: "pedir_celular", motivo: "falta" });
  assert.deepEqual(await atender(pregunta("hola", { celular: "12345" }), null, w.deps), { estado: "pedir_celular", motivo: "invalido" });
  assert.equal(w.contactos.length, 0);
  assert.equal(w.llamadasIA.length, 0);
});

test("Chat: con celular, responde, guarda y descuenta del cupo de 5; la IA no recibe nada que identifique a la persona", async () => {
  const w = mundo();
  const r = await atender(pregunta("¿Cuánto cuesta?", { celular: "300 123 4567", avisoVersion: AVISO_VERSION, historial: [{ rol: "usuario", texto: "hola" }] }), null, w.deps);
  assert.equal(r.estado, "ok");
  assert.equal(r.respuesta, "Respuesta a: ¿Cuánto cuesta?");
  assert.deepEqual(r.cupo, { restantes: 4 }); // solo con el celular: sin tope ni periodo
  assert.equal(w.contactos[0].celular, "+573001234567");
  assert.equal(w.contactos[0].aviso, AVISO_VERSION);
  assert.equal(w.mensajes[0].resultado, "respondida");
  assert.deepEqual(Object.keys(w.llamadasIA[0]).sort(), ["canal", "conversacion", "historial", "pregunta", "videos"]);
  assert.ok(!JSON.stringify(w.llamadasIA[0]).includes("3001234567"));
});

test("Chat: la constancia del aviso solo queda con la versión vigente y con celular", async () => {
  const w = mundo();
  await atender(pregunta("hola", { celular: "3001234567", avisoVersion: "otra-version" }), null, w.deps);
  assert.equal(w.contactos[0].aviso, null);
  const v = mundo({ planes: new Set([U1]) });
  await atender(pregunta("hola", { avisoVersion: AVISO_VERSION }), U1, v.deps); // con sesión y sin celular no hay aviso que constatar
  assert.equal(v.contactos[0].aviso, null);
});

test("Chat: la sexta pregunta sin plan recibe el mensaje de tope y NO llama a la IA", async () => {
  const w = mundo();
  for (let i = 0; i < TOPE_SIN_PLAN; i++) assert.equal((await atender(pregunta(`p${i}`, { celular: "3001234567" }), null, w.deps)).estado, "ok");
  assert.equal(w.llamadasIA.length, TOPE_SIN_PLAN);
  const r = await atender(pregunta("una más", { celular: "3001234567" }), null, w.deps);
  assert.equal(r.estado, "tope");
  assert.equal(r.mensaje, mensajeTopeGenerico());
  assert.match(r.mensaje, new RegExp(CORREO_SOPORTE));
  assert.deepEqual(r.cupo, { restantes: 0 });
  assert.equal(w.llamadasIA.length, TOPE_SIN_PLAN, "no se llamó a la IA");
  // Lo que escribió quien ya no tiene cupo también queda en el CRM (como «sin cupo»), para poder verlo y atenderlo.
  const guardada = w.mensajes.find((m) => m.pregunta === "una más");
  assert.equal(guardada?.resultado, "sin_cupo");
  assert.equal(w.mensajes.length, TOPE_SIN_PLAN + 1);
});

test("Chat: quien solo da un celular no puede saber si ese número tiene plan (ni por el cupo ni por el mensaje de tope)", async () => {
  const tel = "+573001234567";
  const conPlan = mundo({ planes: new Set([U1]), perfiles: new Map([[U1, tel]]) });
  const sinPlan = mundo();
  const a = await atender(pregunta("hola", { celular: "3001234567" }), null, conPlan.deps);
  const b = await atender(pregunta("hola", { celular: "3001234567" }), null, sinPlan.deps);
  assert.equal(a.estado, "ok");
  assert.deepEqual(a.cupo, { restantes: 5 }); // (14 reales) mismo aspecto que un contacto sin plan que no ha preguntado
  assert.deepEqual(Object.keys(a.cupo), Object.keys(b.cupo));
  // Agotado el cupo, el mensaje es el mismo y no dice «15», «hoy» ni «en total».
  const topeMensajes = new Set();
  for (const w of [conPlan, sinPlan]) {
    for (let i = 0; i < 20; i++) {
      const r = await atender(pregunta(`p${i}`, { celular: "3001234567" }), null, w.deps);
      if (r.estado === "tope") {
        topeMensajes.add(r.mensaje);
        break;
      }
    }
  }
  assert.equal(topeMensajes.size, 1);
  assert.doesNotMatch([...topeMensajes][0], /15|Hoy|en total/);
});

test("Chat: con plan (por sesión) no pide celular y da 15 al día; el cupo se detalla solo con sesión", async () => {
  const w = mundo({ planes: new Set([U1]) });
  const r = await atender(pregunta("hola"), U1, w.deps);
  assert.equal(r.estado, "ok");
  assert.deepEqual(r.cupo, { restantes: 14, tope: 15, periodo: "dia" });
  for (let i = 1; i < TOPE_CON_PLAN_DIA; i++) assert.equal((await atender(pregunta(`p${i}`), U1, w.deps)).estado, "ok");
  const tope = await atender(pregunta("otra"), U1, w.deps);
  assert.equal(tope.estado, "tope");
  assert.match(tope.mensaje, /Hoy ya usaste tus 15 preguntas/);
  assert.equal(w.llamadasIA.length, 15);
});

test("Chat: con sesión pero sin plan ni celular se pide el celular; con celular sigue", async () => {
  const w = mundo();
  assert.deepEqual(await atender(pregunta("hola"), U2, w.deps), { estado: "pedir_celular", motivo: "falta" });
  assert.equal(w.llamadasIA.length, 0);
  assert.equal(w.mensajes.length, 0);
  const r = await atender(pregunta("hola", { celular: "3001234567" }), U2, w.deps);
  assert.equal(r.estado, "ok");
  // El celular del perfil cuenta: no se vuelve a pedir.
  const p = mundo({ perfiles: new Map([[U2, "+573001234567"]]) });
  assert.equal((await atender(pregunta("hola"), U2, p.deps)).estado, "ok");
});

test("Chat: «hablar con una persona» anota el caso, no gasta cupo ni IA y no exige el celular a quien ya tiene sesión", async () => {
  const w = mundo();
  const r = await atender(EntradaChat.parse({ accion: "persona", conversacion: CONV, idPeticion: CONV }), U2, w.deps);
  assert.equal(r.estado, "persona");
  assert.match(r.mensaje, /correo/);
  assert.equal(w.contactos[0].estado, "con_persona");
  assert.equal(w.notas.length, 1);
  assert.equal(w.llamadasIA.length, 0);
  assert.equal(w.mensajes.length, 0);
  // Sin sesión ni celular no hay a quién anotarle el caso.
  assert.equal((await atender(EntradaChat.parse({ accion: "persona", conversacion: CONV, idPeticion: CONV }), null, mundo().deps)).estado, "pedir_celular");
});

test("Chat: si la IA marca el caso como de una persona, se anota y se quita la marca del texto", async () => {
  const w = mundo({ ia: async () => ({ texto: `Eso lo ve el equipo. ${MARCA_PERSONA}`, pasarAPersona: false }) });
  const r = await atender(pregunta("quiero que me devuelvan el dinero", { celular: "3001234567" }), null, w.deps);
  assert.equal(r.estado, "ok");
  assert.equal(r.persona, true);
  assert.equal(r.respuesta, "Eso lo ve el equipo.");
  assert.ok(!w.mensajes[0].respuesta.includes("[["));
  assert.equal(w.contactos[0].estado, "con_persona");
  const v = mundo({ ia: async () => ({ texto: "Escríbenos.", pasarAPersona: true }) });
  assert.equal((await atender(pregunta("hola", { celular: "3001234567" }), null, v.deps)).persona, true);
});

test("Chat: si la IA falla, la pregunta vuelve al cupo, el caso pasa a una persona y se avisa con amabilidad", async () => {
  const registros = [];
  const w = mundo({
    ia: async () => {
      throw new Error("El flujo respondió 500.");
    },
  });
  w.deps.registrar = (m, d) => registros.push([m, d]);
  const r = await atender(pregunta("hola", { celular: "3001234567" }), null, w.deps);
  assert.deepEqual(r, { estado: "error", mensaje: MENSAJE_ERROR });
  assert.equal(w.mensajes[0].resultado, "error");
  assert.equal(w.contactos[0].estado, "con_persona");
  assert.equal(registros.length, 1);
  assert.ok(!JSON.stringify(registros).includes("hola"), "el registro no lleva el contenido de la conversación");
  // La pregunta fallida no gastó cupo.
  const otra = await atender(pregunta("de nuevo", { celular: "3001234567" }), null, w.deps);
  assert.equal(otra.estado, "error");
  assert.equal(w.mensajes.filter((m) => m.resultado === "respondida" || m.resultado === "pendiente").length, 0);
});

test("Chat: una respuesta vacía de la IA cuenta como falla; una larga se recorta", async () => {
  const vacia = mundo({ ia: async () => ({ texto: "  ", pasarAPersona: false }) });
  assert.equal((await atender(pregunta("hola", { celular: "3001234567" }), null, vacia.deps)).estado, "error");
  const larga = mundo({ ia: async () => ({ texto: "a".repeat(9000), pasarAPersona: false }) });
  const r = await atender(pregunta("hola", { celular: "3001234567" }), null, larga.deps);
  assert.equal(r.respuesta.length, 2000);
});

test("Chat: un doble envío (mismo idPeticion) no gasta otra pregunta ni vuelve a llamar a la IA", async () => {
  const w = mundo();
  const e = pregunta("hola", { celular: "3001234567" });
  assert.equal((await atender(e, null, w.deps)).estado, "ok");
  assert.equal((await atender(e, null, w.deps)).estado, "en_curso");
  assert.equal(w.llamadasIA.length, 1);
  assert.equal(w.mensajes.length, 1);
});

test("Chat: el cupo visible no revela tope ni periodo a quien solo dio un celular", () => {
  const e = { restantes: 3, tope: 15, periodo: "dia" };
  assert.deepEqual(cupoVisible(e, false), { restantes: 3 });
  assert.deepEqual(cupoVisible({ ...e, restantes: 14 }, false), { restantes: 5 }, "un celular con plan no se distingue de uno sin plan");
  assert.deepEqual(cupoVisible(e, true), { restantes: 3, tope: 15, periodo: "dia" });
  assert.deepEqual(cupoVisible({ ...e, restantes: -1 }, false), { restantes: 0 });
  assert.equal(textoRestantes({ restantes: 1 }), "Te quedan 1 pregunta");
  assert.equal(textoRestantes({ restantes: 4 }), "Te quedan 4 preguntas");
  assert.equal(textoRestantes({ restantes: 14, tope: 15, periodo: "dia" }), "Hoy te quedan 14 de 15");
});

test("Chat: textos de tope, marca de persona y rutas sin chat", () => {
  assert.match(mensajeTope({ con_plan: false, tope: 5, periodo: "total" }), /Ya usaste tus 5 preguntas/);
  assert.deepEqual(separarMarcaPersona(`Hola ${MARCA_PERSONA}`), { texto: "Hola", persona: true });
  assert.deepEqual(separarMarcaPersona("Hola"), { texto: "Hola", persona: false });
  for (const r of ["/", "/login", "/hato", "/hato/abc", "/privacidad", "/campos", "/admin", "/admin/asistente"]) assert.equal(chatVisibleEn(r), true, r);
  for (const r of ["/campo", "/campo/ordeno"]) assert.equal(chatVisibleEn(r), false, r);
});

test("Puente con la IA: solo https (o localhost), clave obligatoria, contrato de entrada y salida", async () => {
  assert.ok(urlWebhookValida("https://n8n.ejemplo.com/webhook/x"));
  assert.ok(urlWebhookValida("http://localhost:5678/webhook/x"));
  for (const mala of [undefined, "", "ftp://a.com", "http://ejemplo.com/x", "no es url"]) assert.equal(urlWebhookValida(mala), null, String(mala));
  assert.equal(proveedorWebhook({ ASISTENTE_WEBHOOK_URL: "https://n8n.ejemplo.com/w" }), null, "sin clave no hay proveedor");
  assert.equal(proveedorWebhook({ ASISTENTE_WEBHOOK_CLAVE: "k" }), null, "sin url no hay proveedor");

  let visto;
  const llamar = async (url, init) => {
    visto = { url: String(url), init };
    return Response.json({ respuesta: "Hola, te cuento.", pasar_a_persona: true });
  };
  const p = proveedorWebhook({ ASISTENTE_WEBHOOK_URL: "https://n8n.ejemplo.com/w", ASISTENTE_WEBHOOK_CLAVE: "secreta" }, llamar);
  const r = await p.responder({ canal: "web", conversacion: CONV, pregunta: "¿Hay plan gratis?", historial: [] });
  assert.deepEqual(r, { texto: "Hola, te cuento.", pasarAPersona: true });
  assert.equal(visto.init.method, "POST");
  assert.equal(visto.init.headers["x-apriscol-clave"], "secreta");
  assert.equal(visto.init.redirect, "error");
  assert.deepEqual(JSON.parse(visto.init.body), { canal: "web", conversacion: CONV, pregunta: "¿Hay plan gratis?", historial: [] });

  const mal = (cuerpo, estado = 200) => proveedorWebhook({ ASISTENTE_WEBHOOK_URL: "https://n8n.ejemplo.com/w", ASISTENTE_WEBHOOK_CLAVE: "k" }, async () => new Response(cuerpo, { status: estado }));
  await assert.rejects(mal("{}").responder({ canal: "web", conversacion: CONV, pregunta: "a", historial: [] }), /no se entiende/);
  await assert.rejects(mal("no json").responder({ canal: "web", conversacion: CONV, pregunta: "a", historial: [] }), /no se entiende/);
  await assert.rejects(mal("{}", 500).responder({ canal: "web", conversacion: CONV, pregunta: "a", historial: [] }), /500/);
});

test("Puente con la IA: si el flujo no contesta a tiempo se corta", async () => {
  const lento = (_url, init) => new Promise((_ok, no) => init.signal.addEventListener("abort", () => no(new Error("abortado"))));
  const p = proveedorWebhook({ ASISTENTE_WEBHOOK_URL: "https://n8n.ejemplo.com/w", ASISTENTE_WEBHOOK_CLAVE: "k" }, lento, 30);
  await assert.rejects(p.responder({ canal: "web", conversacion: CONV, pregunta: "a", historial: [] }), /abortado/);
});

test("Límites: por IP, por celulares distintos y origen de la llamada", () => {
  const m = crearLimiteMensajes(3, 1000);
  assert.equal(m.permitir("a", 0) && m.permitir("a", 1) && m.permitir("a", 2), true);
  assert.equal(m.permitir("a", 3), false);
  assert.equal(m.permitir("b", 3), true, "otra IP no se afecta");
  assert.equal(m.permitir("a", 1500), true, "la ventana se libera");

  const c = crearLimiteCelulares(2, 1000);
  assert.equal(c.permitir("a", "+573001", 0), true);
  assert.equal(c.permitir("a", "+573002", 1), true);
  assert.equal(c.permitir("a", "+573003", 2), false, "un tercer celular distinto desde la misma IP");
  assert.equal(c.permitir("a", "+573001", 3), true, "uno que ya usó sigue pasando");
  assert.equal(c.permitir("b", "+573003", 3), true);
  assert.equal(c.permitir("a", "+573003", 1200), true, "pasada la ventana vuelve a admitir");

  const cab = (o) => ({ get: (k) => o[k] ?? null });
  assert.equal(ipDe(cab({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" })), "1.2.3.4");
  assert.equal(ipDe(cab({ "x-real-ip": "5.6.7.8" })), "5.6.7.8");
  assert.equal(ipDe(cab({})), "desconocida");
  assert.equal(origenPermitido(cab({})), true);
  assert.equal(origenPermitido(cab({ "sec-fetch-site": "same-origin" })), true);
  assert.equal(origenPermitido(cab({ "sec-fetch-site": "cross-site" })), false);
});

test("Seguridad del código: el userId sale de la sesión, la llave secreta nunca es pública y el celular no abre historial", () => {
  const ruta = readFileSync(new URL("../app/api/asistente/route.ts", import.meta.url), "utf8");
  const servidor = readFileSync(new URL("../lib/asistente/servidor.ts", import.meta.url), "utf8");
  const componente = readFileSync(new URL("../components/AsistenteChat.tsx", import.meta.url), "utf8");
  const atenderSrc = readFileSync(new URL("../lib/asistente/atender.ts", import.meta.url), "utf8");
  const sesion = readFileSync(new URL("../lib/asistente/sesion.ts", import.meta.url), "utf8");
  assert.match(sesion, /auth\.getUser\(\)/, "la sesión se verifica con getUser (no getSession)");
  assert.doesNotMatch(ruta, /entrada\.data\.userId|body\.userId|json\.userId/);
  assert.match(ruta, /atender\(entrada\.data, userId,/);
  assert.match(servidor, /process\.env\.SUPABASE_SECRET_KEY/);
  for (const f of [ruta, componente, atenderSrc]) assert.doesNotMatch(f, /NEXT_PUBLIC_[A-Z_]*(SECRET|WEBHOOK|ASISTENTE)/);
  assert.doesNotMatch(componente, /SUPABASE_SECRET_KEY|ASISTENTE_WEBHOOK/, "el navegador no conoce la llave ni el webhook");
  // El navegador no manda ni recibe un id de usuario.
  assert.doesNotMatch(componente, /userId|user_id/);
  // Toda respuesta con cupo pasa por cupoVisible (que recorta lo que no se debe decir a quien solo dio un celular).
  assert.equal((atenderSrc.match(/cupo: /g) ?? []).length, (atenderSrc.match(/cupo: cupoVisible\(/g) ?? []).length);
});

test("Celular: el que escribe la persona se normaliza igual que en la base", () => {
  assert.equal(normalizarCelular("300 123 4567"), "+573001234567");
});

test("Respuesta del chat: un bloque largo se parte en párrafos cortos sin cortar oraciones; lo ya separado y lo corto no se tocan", () => {
  const bloque =
    "En la parte de Leche ves la producción de toda la finca, la calidad (grasa, proteína y células somáticas), los despachos al comprador con los litros y lo que te deben, y el frío del tanque y del equipo. El ordeño se anota por jornada y por turnos desde Hato, y si un animal está en periodo de retiro su leche se marca como descartada y la app te avisa. Viene desde el plan Cría. Conviene anotar cada jornada y mirar la tendencia, no un solo dato; evita dejar jornadas sin registrar. ¿Te ayudo con otra duda?";
  const partido = partirEnParrafos(bloque);
  const parrafos = partido.split("\n\n");
  assert.ok(parrafos.length >= 3, "debe quedar en varios párrafos");
  assert.equal(parrafos[parrafos.length - 1], "¿Te ayudo con otra duda?", "la pregunta final queda sola");
  assert.equal(parrafos.join(" "), bloque, "no se pierde ni se cambia ninguna palabra");
  assert.ok(parrafos.every((p) => p.length <= 260), "ningún párrafo queda hecho un bulto");
  // Abreviaturas y decimales no son fin de oración.
  const horario = "Escríbele al equipo a soporte (de 8 a. m. a 5 p. m.) y te responden por ahí. Cuesta 3,6 dólares al mes. Eso incluye todos los módulos. No hay pruebas gratis ni plan gratuito para nadie, ni siquiera por unos días.";
  assert.equal(partirEnParrafos(horario).split("\n\n").join(" "), horario);
  assert.ok(!partirEnParrafos(horario).includes("a.\n\nm."), "«a. m.» no se corta");
  // Ya separado o corto: igual.
  assert.equal(partirEnParrafos("Uno.\n\nDos."), "Uno.\n\nDos.");
  assert.equal(partirEnParrafos("Hola. Te ayudo."), "Hola. Te ayudo.");
  assert.equal(partirEnParrafos("a".repeat(400)), "a".repeat(400));
});

test("Chat: el administrador de la plataforma (solo con su sesión) pregunta sin tope y su conversación SÍ queda en el CRM; los demás conservan su cupo", async () => {
  const ADMIN = "99999999-9999-4999-8999-999999999999";
  const w = mundo({ admins: new Set([ADMIN]) });
  const deps = { ...w.deps, esAdministrador: async (id) => id === ADMIN };
  // Muchas más de 5 y de 15: todas responden, el cupo se ve ilimitado y todas quedan guardadas (con su respuesta) para revisarlas en el panel.
  for (let i = 0; i < 20; i++) {
    const r = await atender(pregunta(`admin ${i}`), ADMIN, deps);
    assert.equal(r.estado, "ok");
    assert.deepEqual(r.cupo, { restantes: 0, ilimitado: true });
  }
  assert.equal(w.llamadasIA.length, 20);
  assert.equal(w.contactos.length, 1);
  assert.equal(w.mensajes.length, 20);
  assert.ok(w.mensajes.every((m) => m.resultado === "respondida" && m.respuesta));
  assert.equal(textoRestantes({ restantes: 0, ilimitado: true }), "Sin límite de preguntas");
  // Sin celular y sin plan, al administrador tampoco se le pide el celular.
  assert.equal(w.contactos[0].celular, null);
  // El tope enorme NO se gana escribiendo el celular del administrador (aunque ese celular esté en su contacto): sin su sesión, ni la IA ni el cupo.
  const w3 = mundo({ admins: new Set([ADMIN]), perfiles: new Map([[ADMIN, "+573006813421"]]) });
  const d3 = { ...w3.deps, esAdministrador: async (id) => id === ADMIN };
  assert.equal((await atender(pregunta("soy yo"), ADMIN, d3)).estado, "ok"); // con su sesión, el contacto queda con el celular de su perfil
  const llamadas = w3.llamadasIA.length;
  const intruso = await atender(pregunta("gratis", { celular: "3006813421" }), null, d3);
  assert.equal(intruso.estado, "tope");
  assert.equal(w3.llamadasIA.length, llamadas, "no se llamó a la IA");
  // Si la base todavía no le da el tope enorme (migración sin aplicar), contesta igual aunque no se guarde, en vez de toparlo.
  const sinMigrar = mundo();
  const dsm = { ...sinMigrar.deps, esAdministrador: async (id) => id === ADMIN };
  for (let i = 0; i < TOPE_SIN_PLAN + 3; i++) assert.equal((await atender(pregunta(`a${i}`), ADMIN, dsm)).estado, "ok");
  // Si la base falla del todo, el administrador igual recibe su respuesta.
  const rota = { ...w.deps, identificar: async () => { throw new Error("base caída"); }, esAdministrador: async () => true };
  assert.equal((await atender(pregunta("hola"), ADMIN, rota)).estado, "ok");
  // Otra persona con sesión: su cupo de siempre (sin plan, 5 en total).
  for (let i = 0; i < TOPE_SIN_PLAN; i++) assert.equal((await atender(pregunta(`u${i}`, { celular: "3001234567" }), U1, deps)).estado, "ok");
  assert.equal((await atender(pregunta("una más", { celular: "3001234567" }), U1, deps)).estado, "tope");
  // Un celular (aunque sea «el del administrador») nunca da el permiso: sin sesión son 5 y se acabó.
  for (let i = 0; i < TOPE_SIN_PLAN; i++) assert.equal((await atender(pregunta(`c${i}`, { celular: "3006813421" }), null, deps)).estado, "ok");
  assert.equal((await atender(pregunta("otra", { celular: "3006813421" }), null, deps)).estado, "tope");
  // Si no se puede comprobar si es administrador, se trata como una persona más.
  const fallando = { ...w.deps, esAdministrador: async () => { throw new Error("sin red"); } };
  assert.equal((await atender(pregunta("x", { celular: "3009990000" }), U2, fallando)).estado, "ok");
  // Si la IA falla con el administrador: aviso amable, la pregunta queda como «error» y NO lo pasa a una persona ni deja notas.
  const caida = mundo({ ia: async () => { throw new Error("caída"); }, admins: new Set([ADMIN]) });
  const r = await atender(pregunta("hola"), ADMIN, { ...caida.deps, esAdministrador: async () => true });
  assert.equal(r.estado, "error");
  assert.equal(caida.mensajes[0].resultado, "error");
  assert.equal(caida.notas.length, 0);
  // La ruta comprueba al administrador con la sesión de la persona, no con la llave de servicio.
  const ruta = readFileSync(new URL("../lib/asistente/sesion.ts", import.meta.url), "utf8");
  assert.match(ruta, /from\("plataforma_admins"\)/);
});

test("Chat: si guardar la respuesta falla una vez, se reintenta y la conversación queda completa", async () => {
  const w = mundo();
  let intentos = 0;
  const guardar = w.deps.guardarRespuesta;
  const deps = { ...w.deps, guardarRespuesta: async (...a) => { if (++intentos === 1) throw new Error("red"); return guardar(...a); } };
  const r = await atender(pregunta("hola", { celular: "3001234567" }), null, deps);
  assert.equal(r.estado, "ok");
  assert.equal(intentos, 2);
  assert.equal(w.mensajes[0].resultado, "respondida");
  // Si falla las dos veces, igual recibe su respuesta (la pregunta queda pendiente).
  const w2 = mundo();
  const deps2 = { ...w2.deps, guardarRespuesta: async () => { throw new Error("red"); } };
  assert.equal((await atender(pregunta("hola", { celular: "3001234567" }), null, deps2)).estado, "ok");
  assert.equal(w2.mensajes[0].resultado, "pendiente");
});

test("Formularios en vivo: queda el año más reciente, las observaciones repetidas se juntan y el HTML sale limpio", () => {
  assert.equal(textoPlano("<p><strong>Art&iacute;culo 70. </strong>Uno</p>\r\n<p>Dos&nbsp;m&aacute;s</p>"), "Artículo 70. Uno\nDos más");
  const fila = (codigo, anio, valor, observaciones = "<p>Sanciones</p>") => ({ codigo, descripcion: `FORMULARIO  ${codigo}`, observaciones, valor, anio });
  const d = armarDatosVivos([fila("A05", 2026, 80000), fila("A01", 2025, 1), fila("A01", 2026, 4100)], 127000);
  assert.deepEqual(d.formularios, [
    { codigo: "A01", nombre: "FORMULARIO A01", valor: 4100, anio: 2026 },
    { codigo: "A05", nombre: "FORMULARIO A05", valor: 80000, anio: 2026 },
  ]);
  assert.deepEqual(d.observaciones, [{ formularios: ["A01", "A05"], texto: "Sanciones" }]);
  assert.equal(d.afiliacion, 127000);
});

test("Videos: la marca se quita siempre y la dirección sale de nuestra lista, con la serie del canal", () => {
  assert.deepEqual(separarMarcaVideo("Así se ordeña. [[VIDEO:5]]"), { texto: "Así se ordeña.", video: 5 });
  assert.deepEqual(separarMarcaVideo("Nada [[VIDEO:https://otro.sitio]]"), { texto: "Nada", video: null });
  assert.match(videoPorNumero(5).url, /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}&list=PL/);
  assert.equal(videoPorNumero(999), null);
  assert.ok(videosParaIA().every((v) => !("youtube" in v) && !JSON.stringify(v).includes("http")));
});

test("Chat: la IA recibe los formularios del momento y el video vuelve como botón; si la base falla, responde igual", async () => {
  const datos = armarDatosVivos([{ codigo: "A05", descripcion: "CRG", observaciones: null, valor: 80000, anio: 2026 }], 127000);
  const pedir = () => pregunta("¿Cómo anoto el ordeño?", { celular: "3001234567" });
  const m = mundo({ ia: () => ({ texto: "Se anota en Leche.\n\n[[VIDEO:5]]", pasarAPersona: false }) });
  m.deps.datos = async () => datos;
  const r = await atender(pedir(), null, m.deps);
  assert.equal(r.respuesta, "Se anota en Leche.");
  assert.equal(r.video.titulo, "Ordeño y leche");
  assert.deepEqual(m.llamadasIA[0].datos, datos);
  m.deps.datos = async () => {
    throw new Error("sin base");
  };
  assert.equal((await atender(pedir(), null, m.deps)).estado, "ok");
  assert.equal("datos" in m.llamadasIA[1], false);
});

test("limpiarReglamento: deja solo texto y listas cortas, y descarta lo que no sirve", () => {
  assert.equal(limpiarReglamento(null), undefined);
  assert.equal(limpiarReglamento("x"), undefined);
  const r = limpiarReglamento({
    fichas: [
      { titulo: "  Denuncia   de nacimiento ", resumen: "Se envía en 30 días.", cita: "Art. 34", plazo: "30 días", quien: null, estado: "vigente", nota: null, siguientes: ["¿Y si me paso?", "", 5], del_mismo_tema: ["Otro tema"] },
      { titulo: "", resumen: "sin título" },
      { titulo: "sin resumen" },
    ],
    hay_mas_para_afiliados: true,
    indice: ["Plazos", "Multas"],
    contacto: { nombre: "FEDEANCO", correo: "a@b.co", celular: null },
  });
  assert.equal(r.fichas.length, 1);
  assert.equal(r.fichas[0].titulo, "Denuncia de nacimiento");
  assert.deepEqual(r.fichas[0].siguientes, ["¿Y si me paso?"]);
  assert.equal(r.hay_mas_para_afiliados, true);
  assert.deepEqual(r.contacto, { nombre: "FEDEANCO", correo: "a@b.co", celular: null });
  assert.deepEqual(limpiarReglamento({}).fichas, []);
});
