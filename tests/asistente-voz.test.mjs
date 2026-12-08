import test from "node:test";
import assert from "node:assert/strict";
import { claseReconocedor, mensajeErrorDictado, unirDictado } from "../lib/asistente/voz.ts";
import { cabecerasDeSeguridad } from "../lib/cabeceras-seguridad.ts";

test("Voz: lo dictado se suma a lo escrito, sin pasar del máximo", () => {
  assert.equal(unirDictado("", [" cuánto cuesta ", " el plan"], 600), "Cuánto cuesta el plan");
  assert.equal(unirDictado("Hola ", ["cuánto cuesta"], 600), "Hola cuánto cuesta");
  assert.equal(unirDictado("Hola", ["  "], 600), "Hola");
  assert.equal(unirDictado("", ["a".repeat(700)], 600).length, 600);
});

test("Voz: sin reconocimiento en el navegador no hay micrófono", () => {
  assert.equal(claseReconocedor(undefined), null);
  assert.equal(claseReconocedor({}), null);
  class R {}
  assert.equal(claseReconocedor({ SpeechRecognition: R }), R);
  assert.equal(claseReconocedor({ webkitSpeechRecognition: R }), R);
});

test("Voz: cada falla se explica, y detenerlo no es una falla", () => {
  assert.equal(mensajeErrorDictado("aborted"), "");
  for (const c of ["not-allowed", "service-not-allowed", "no-speech", "audio-capture", "network", "otra"]) assert.ok(mensajeErrorDictado(c).length > 20);
});

test("Voz: la política deja el micrófono solo a la propia app", () => {
  const p = cabecerasDeSeguridad("https://x.supabase.co", true).find((c) => c.key === "Permissions-Policy").value;
  assert.match(p, /microphone=\(self\)/);
  assert.match(p, /camera=\(\)/);
});
