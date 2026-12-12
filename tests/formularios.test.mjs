import test from "node:test";
import assert from "node:assert/strict";
import { nombreFormulario, parrafos } from "../lib/formularios.ts";

test("formularios: el nombre se ve como frase, sin el encabezado repetido y con tildes", () => {
  assert.equal(nombreFormulario("FORMULARIO UNICO DE  DENUNCIA  DE SERVICIO POR INSEMINACION ARTIFICIAL"), "Denuncia de servicio por inseminación artificial");
  assert.equal(nombreFormulario(null), "");
});

test("formularios: las condiciones en HTML quedan como párrafos de texto", () => {
  const html = '<p style="text-align:center"><strong>CAPITULO VI</strong></p>\r\n\r\n<p><strong>Art&iacute;culo 70. </strong>Informaci&oacute;n <script>x</script>&nbsp;falsa</p>';
  assert.deepEqual(parrafos(html), ["CAPITULO VI", "Artículo 70. Información x falsa"]);
});
