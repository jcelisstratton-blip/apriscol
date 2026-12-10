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

test("cada servicio pide su formulario: embriones A03, inseminación A02, monta grupal A01a", () => {
  for (const [codigo, nombre] of [["A03", /embriones/], ["A02", /inseminaci/], ["A01a", /grupal/]]) {
    const c = { afiliado: true, requeridos: [{ codigo, disponibles: 0 }, { codigo: "A04", disponibles: 1 }] };
    assert.deepEqual(formulariosFaltantes(c), [codigo]);
    assert.match(avisoFaltantes(c), nombre);
  }
});

test("quien no es afiliado va a la pantalla de pago", () => {
  assert.equal(RUTA_AFILIARME, "/onboarding/afiliarme");
});
