import test from "node:test";
import assert from "node:assert/strict";
import { avisoFaltantes, formulariosFaltantes, RUTA_AFILIARME } from "../lib/crg.ts";

const monta = (a01, a04) => ({ afiliado: true, requeridos: [{ codigo: "A01", disponibles: a01 }, { codigo: "A04", disponibles: a04 }] });

test("con A01 y A04 disponibles no falta nada y no hay aviso", () => {
  assert.deepEqual(formulariosFaltantes(monta(3, 1)), []);
  assert.equal(avisoFaltantes(monta(3, 1)), null);
});

test("sin ningún formulario se avisa que debe adquirir los consecutivos para registrar al nuevo animal", () => {
  const a = avisoFaltantes(monta(0, 0));
  assert.match(a, /ningún formulario disponible/);
  assert.match(a, /adquirir los consecutivos correspondientes/);
  assert.match(a, /A01/);
  assert.match(a, /A04/);
});

test("si solo falta uno, nombra cuál", () => {
  assert.deepEqual(formulariosFaltantes(monta(2, 0)), ["A04"]);
  const a = avisoFaltantes(monta(2, 0));
  assert.match(a, /te falta adquirir/);
  assert.match(a, /A04/);
  assert.doesNotMatch(a, /A01/);
});

test("por embriones también se exige A03 y por semen colectado A10", () => {
  const emb = { afiliado: true, requeridos: [{ codigo: "A01", disponibles: 1 }, { codigo: "A04", disponibles: 1 }, { codigo: "A03", disponibles: 0 }] };
  assert.deepEqual(formulariosFaltantes(emb), ["A03"]);
  const sem = { afiliado: true, requeridos: [{ codigo: "A01", disponibles: 1 }, { codigo: "A04", disponibles: 1 }, { codigo: "A10", disponibles: 0 }] };
  assert.match(avisoFaltantes(sem), /A10/);
});

test("quien no es afiliado va a la pantalla de pago", () => {
  assert.equal(RUTA_AFILIARME, "/onboarding/afiliarme");
});
