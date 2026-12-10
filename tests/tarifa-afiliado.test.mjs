import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PLANES, PRECIO_AFILIADO_FEDEANCO, planPorId, precioMes } from "../lib/planes.ts";

const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8");

test("la tarifa de afiliado deja Hacienda en US$ 20 y no toca los demás planes", () => {
  assert.equal(PRECIO_AFILIADO_FEDEANCO, 20);
  assert.equal(precioMes(planPorId("hacienda"), false, 1, "afiliado_fedeanco"), 20);
  assert.equal(precioMes(planPorId("hacienda"), true, 1, "afiliado_fedeanco"), 16);
  for (const p of PLANES.filter((x) => x.id !== "hacienda")) {
    assert.equal(precioMes(p, false, 1, "afiliado_fedeanco"), precioMes(p, false, 1, "estandar"));
  }
});

test("sin tarifa de afiliado el precio no cambia", () => {
  assert.equal(precioMes(planPorId("hacienda"), false), 72);
  assert.equal(precioMes(planPorId("hacienda"), false, 1, "estandar"), 72);
});

test("la tarifa solo la asigna la base: columna protegida y función que exige animales del libro", () => {
  const sql = leer("supabase/migrations/20261210120000_tarifa_afiliado_fedeanco.sql");
  assert.match(sql, /fincas_tarifa_guard/);
  assert.match(sql, /apriscol\.asignando_tarifa/);
  assert.match(sql, /a\.libro_id is not null/);
  assert.match(sql, /revoke execute on function public\.marcar_tarifa_afiliado\(uuid\) from public, anon/);
  assert.match(sql, /private\.es_admin_plataforma\(\)/);
});
