import test from "node:test";
import assert from "node:assert/strict";
import { accionPosible, animalCompartido, yaEnLibro, infoEstado, FEDERACION, TEXTO_AUTORIZACION } from "../lib/federacion.ts";

test("solo un animal aprobado llega a la federación", () => {
  assert.equal(animalCompartido(null), false);
  assert.equal(animalCompartido(undefined), false);
  for (const e of ["solicitado", "en_visita", "con_observaciones"]) assert.equal(animalCompartido(e), false);
  assert.equal(animalCompartido("aprobado"), true);
});

test("el criador solicita si no hay solicitud, pide nueva revisión con observaciones y en lo demás no puede hacer nada", () => {
  assert.equal(accionPosible(null), "solicitar");
  assert.equal(accionPosible("con_observaciones"), "nueva_revision");
  for (const e of ["solicitado", "en_visita", "aprobado"]) assert.equal(accionPosible(e), null);
});

test("cada estado tiene etiqueta y explicación, y solo el aprobado dice que se comparte", () => {
  for (const e of ["solicitado", "en_visita", "con_observaciones", "aprobado"]) {
    const i = infoEstado(e);
    assert.ok(i.etiqueta && i.explicacion);
  }
  assert.match(infoEstado("aprobado").explicacion, /definitiva/);
  assert.match(infoEstado("solicitado").explicacion, /no se comparte nada/i);
  assert.match(infoEstado("con_observaciones").explicacion, /no se comparte nada/i);
});

test("el texto dice qué se comparte, cuándo, que la aprobación es definitiva y deja fuera lo económico", () => {
  assert.match(TEXTO_AUTORIZACION, new RegExp(FEDERACION));
  assert.match(TEXTO_AUTORIZACION, /microchip/i);
  assert.match(TEXTO_AUTORIZACION, /genealog/i);
  assert.match(TEXTO_AUTORIZACION, /definitiva/i);
  assert.match(TEXTO_AUTORIZACION, /no se comparten tus gastos, ventas, costos ni nómina/i);
});

test("un animal traído del libro genealógico ya está registrado; uno nuevo no", () => {
  assert.equal(yaEnLibro("uuid-del-libro"), true);
  assert.equal(yaEnLibro(null), false);
  assert.equal(yaEnLibro(undefined), false);
});
