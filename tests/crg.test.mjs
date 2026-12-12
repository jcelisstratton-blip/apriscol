import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { avisoFaltantes, avisoSinChips, consecutivosSugeridos, formulariosFaltantes, RUTA_AFILIARME } from "../lib/crg.ts";

const nums = (n) => Array.from({ length: n }, (_, i) => ({ id: 100 + i, numero: String(2000 + i) }));
const monta = (a01, a04) => ({ afiliado: true, requeridos: [{ codigo: "A01", disponibles: a01, numeros: nums(a01) }, { codigo: "A04", disponibles: a04, numeros: nums(a04).map((x) => ({ ...x, id: x.id + 500 })) }] });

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
    const c = { afiliado: true, requeridos: [{ codigo, disponibles: 0, numeros: [] }, { codigo: "A04", disponibles: 1, numeros: nums(1) }] };
    assert.deepEqual(formulariosFaltantes(c), [codigo]);
    assert.match(avisoFaltantes(c), nombre);
  }
});

test("quien no es afiliado va a la pantalla de pago", () => {
  assert.equal(RUTA_AFILIARME, "/onboarding/afiliarme");
});

test("se sugiere el primer consecutivo disponible de cada formulario y se omite el que no tiene", () => {
  assert.deepEqual(consecutivosSugeridos(monta(3, 2)), { A01: 100, A04: 600 });
  assert.deepEqual(consecutivosSugeridos(monta(0, 2)), { A04: 600 });
});

test("el CRG pide también A05 y la solicitud guarda el parto y los tres consecutivos", () => {
  const c = { afiliado: true, requeridos: [{ codigo: "A05", disponibles: 0, numeros: [] }] };
  assert.match(avisoFaltantes(c), /certificado de registro/);
  const sql = readFileSync(new URL("../supabase/migrations/20261212084707_crg_guarda_parto_y_consecutivos.sql", import.meta.url), "utf8");
  for (const col of ["parto_id", "formulario_servicio", "consecutivo_servicio_numero", "consecutivo_nacimiento_numero", "consecutivo_crg_numero"]) assert.ok(sql.includes(`add column if not exists ${col}`), col);
  assert.doesNotMatch(sql, /drop column/i);
});

test("el consecutivo del servicio queda también en el libro genealógico y en el nacido, con el nombre de su formulario", () => {
  const sql = readFileSync(new URL("../supabase/migrations/20261212100704_consecutivo_servicio_en_libro_y_crias.sql", import.meta.url), "utf8");
  assert.match(sql, /libro_genealogico add column if not exists consecutivo_servicio text/);
  assert.match(sql, /update public\.crias set consecutivo_servicio_numero = v_serv\.numero, formulario_servicio = v_serv\.formulario_codigo, formulario_servicio_nombre = v_nombre/);
});

test("ningún nacido va sin chip: sin chips libres se avisa; la base lo exige y el libro distingue lo migrado de lo nuevo", () => {
  assert.match(avisoSinChips({ afiliado: true, requeridos: [], chips: [] }), /ningún nacido se registra sin chip/);
  assert.equal(avisoSinChips({ afiliado: true, requeridos: [], chips: [{ id: 1, chip: "000*111" }] }), null);
  const sql = readFileSync(new URL("../supabase/migrations/20261212110434_crg_chip_y_libro_de_nacidos.sql", import.meta.url), "utf8");
  assert.match(sql, /if v_chip is null then raise exception 'Elige un chip disponible para el nacido\.'/);
  assert.match(sql, /origen_registro text not null default 'migracion'/);
  assert.match(sql, /v_padre, v_madre, v_padre_chip, v_madre_chip/);
});

test("el chip se marca usado al aprobar la solicitud (no al pedirla): a nombre del solicitante, estado 1 y homologado «N»", () => {
  const sql = readFileSync(new URL("../supabase/migrations/20261212112058_chip_se_marca_al_aprobar.sql", import.meta.url), "utf8");
  assert.match(sql, /update public\.chips set nid_propietario = t\.nid_propietario, estado = 1, homologado = 'N'/);
  assert.equal(sql.match(/update public\.chips/g).length, 1);
});

test("los consecutivos del CRG igual que el chip: al pedirlo quedan reservados; estado 1 y fecha de uso solo al aprobar", () => {
  const sql = readFileSync(new URL("../supabase/migrations/20261212112708_consecutivos_se_marcan_al_aprobar.sql", import.meta.url), "utf8");
  assert.match(sql, /update public\.consecutivos set solicitud_registro_id = v_sol where id = any\(p_consecutivos\);/);
  assert.match(sql, /update public\.consecutivos set estado = 1, fecha_uso = [^;]* where solicitud_registro_id = new\.id;/);
  assert.equal(sql.match(/set estado = 1/g).length, 1); // nada de consecutivos usados al pedir
});
