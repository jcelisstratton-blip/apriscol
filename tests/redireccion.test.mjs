import test from "node:test";
import assert from "node:assert/strict";
import { destinoSeguro } from "../lib/redireccion.ts";

test("redirección: solo rutas internas, también con los caracteres que el navegador borra", () => {
  assert.equal(destinoSeguro("/reproduccion/partos/1?a=2#crg"), "/reproduccion/partos/1?a=2#crg");
  for (const malo of ["//otro.sitio", "/\\otro.sitio", "/\t/otro.sitio", "/\n/otro.sitio", "/\r/otro.sitio", "/ /otro.sitio", "https://otro.sitio", "", null]) {
    assert.equal(destinoSeguro(malo, "/x"), "/x", JSON.stringify(malo));
  }
});
