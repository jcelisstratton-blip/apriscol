import test from "node:test";
import assert from "node:assert/strict";
import { atenderVoz } from "../lib/asistente/atender-voz.ts";
import { transcriptorDe } from "../lib/asistente/transcribir.ts";
import { duracionLegible, extensionDeAudio, mensajeErrorMicrofono } from "../lib/asistente/voz.ts";
import { cabecerasDeSeguridad } from "../lib/cabeceras-seguridad.ts";

const audio = new Blob(["x"], { type: "audio/webm;codecs=opus" });
const estado = (e = {}) => ({ contacto_id: "c", estado: "nuevo", con_plan: false, tope: 5, usadas: 0, restantes: 5, periodo: "total", tiene_celular: true, ...e });

function dependencias(e = estado(), texto = "cuánto cuesta") {
  const llamadas = [];
  return {
    llamadas,
    identificar: async () => e,
    esAdministrador: async () => false,
    transcribir: async () => (llamadas.push(1), texto),
  };
}

test("Audio: formatos de celular y computador; lo demás se rechaza", () => {
  assert.equal(extensionDeAudio("audio/webm;codecs=opus"), "webm");
  assert.equal(extensionDeAudio("audio/mp4"), "mp4");
  assert.equal(extensionDeAudio("video/mp4"), null);
  assert.equal(extensionDeAudio(""), null);
  assert.equal(duracionLegible(67), "1:07");
  assert.match(mensajeErrorMicrofono("NotAllowedError"), /permiso/);
});

test("Audio: sin celular ni sesión, o sin preguntas, NO se llama a la transcripción", async () => {
  const a = dependencias();
  assert.equal((await atenderVoz({ audio }, null, a)).estado, "pedir_celular");
  assert.equal((await atenderVoz({ audio, celular: "123" }, null, a)).estado, "pedir_celular");
  const b = dependencias(estado({ restantes: 0, usadas: 5 }));
  assert.equal((await atenderVoz({ audio, celular: "300 123 4567" }, null, b)).estado, "tope");
  const c = dependencias(estado({ tope: 1_000_000, restantes: 999 }));
  assert.equal((await atenderVoz({ audio, celular: "300 123 4567" }, null, c)).estado, "tope");
  assert.equal(a.llamadas.length + b.llamadas.length + c.llamadas.length, 0);
});

test("Audio: con cupo devuelve el texto; vacío o falla, se explica", async () => {
  assert.deepEqual(await atenderVoz({ audio, celular: "300 123 4567" }, null, dependencias()), { estado: "ok", texto: "cuánto cuesta" });
  assert.equal((await atenderVoz({ audio }, "u", dependencias(estado(), ""))).estado, "error");
  const falla = { ...dependencias(), transcribir: async () => { throw new Error("500"); } };
  assert.equal((await atenderVoz({ audio }, "u", falla)).estado, "error");
});

test("Whisper: sin clave no hay micrófono; con clave se manda el archivo y se limpia la salida", async () => {
  assert.equal(transcriptorDe({}), null);
  assert.equal(transcriptorDe({ ASISTENTE_VOZ_CLAVE: "k", ASISTENTE_VOZ_URL: "http://otro.com/x" }), null);
  let pedido;
  let salida = "  Hola  ";
  const llamar = async (url, op) => ((pedido = { url: String(url), op }), Response.json({ text: salida }));
  const t = transcriptorDe({ ASISTENTE_VOZ_CLAVE: "k" }, llamar);
  assert.equal(await t(audio), "Hola");
  assert.equal(pedido.url, "https://api.openai.com/v1/audio/transcriptions");
  assert.equal(pedido.op.headers.authorization, "Bearer k");
  assert.equal(pedido.op.body.get("model"), "whisper-1");
  assert.equal(pedido.op.body.get("language"), "es");
  assert.equal(pedido.op.body.get("file").name, "audio.webm");
  salida = "Subtítulos realizados por la comunidad de Amara.org";
  assert.equal(await t(audio), "");
  await assert.rejects(transcriptorDe({ ASISTENTE_VOZ_CLAVE: "k" }, async () => new Response("", { status: 401 }))(audio));
});

test("Audio: la política deja el micrófono solo a la propia app", () => {
  const p = cabecerasDeSeguridad("https://x.supabase.co", true).find((c) => c.key === "Permissions-Policy").value;
  assert.match(p, /microphone=\(self\)/);
  assert.match(p, /camera=\(\)/);
});
