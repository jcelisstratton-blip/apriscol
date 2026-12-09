import test from "node:test";
import assert from "node:assert/strict";
import { animalCompartido, estadoCompartido, FEDERACION, TEXTO_AUTORIZACION } from "../lib/federacion.ts";

const fila = (animal_id, extra = {}) => ({ animal_id, federacion: FEDERACION, revocado_en: null, ...extra });

test("sin autorizaciones no se comparte nada", () => {
  const e = estadoCompartido([]);
  assert.equal(e.finca, false);
  assert.equal(animalCompartido(e, "a1"), false);
});

test("una autorización de toda la finca comparte todos los animales", () => {
  const e = estadoCompartido([fila(null)]);
  assert.equal(e.finca, true);
  assert.equal(animalCompartido(e, "cualquiera"), true);
});

test("una autorización de un animal comparte solo ese", () => {
  const e = estadoCompartido([fila("a1")]);
  assert.equal(e.finca, false);
  assert.equal(animalCompartido(e, "a1"), true);
  assert.equal(animalCompartido(e, "a2"), false);
});

test("lo revocado ya no cuenta, y lo de otra federación tampoco", () => {
  const e = estadoCompartido([fila(null, { revocado_en: "2026-12-09T10:00:00Z" }), fila("a1", { revocado_en: "2026-12-09T10:00:00Z" }), fila("a2", { federacion: "OTRA" })]);
  assert.equal(e.finca, false);
  assert.equal(animalCompartido(e, "a1"), false);
  assert.equal(animalCompartido(e, "a2"), false);
});

test("el texto de autorización dice qué se comparte y deja fuera lo económico", () => {
  assert.match(TEXTO_AUTORIZACION, /FEDEANCO/);
  assert.match(TEXTO_AUTORIZACION, /genealog/i);
  assert.match(TEXTO_AUTORIZACION, /no se comparten tus gastos, ventas, costos ni nómina/i);
  assert.match(TEXTO_AUTORIZACION, /cuando quieras/i);
});
