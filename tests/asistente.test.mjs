import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TOPE_CON_PLAN_DIA, TOPE_SIN_PLAN, ESTADOS_CONTACTO, ESTADO_CONTACTO, celularLegible, esEstadoContacto, normalizarCelular, textoCupo } from "../lib/asistente/crm.ts";

const SQL = readFileSync(new URL("../supabase/migrations/20261205150000_crm_asistente.sql", import.meta.url), "utf8");

test("Asistente: celular normalizado (mismos casos que private.normalizar_celular)", () => {
  const casos = [
    ["3001234567", "+573001234567"],
    ["300 123 4567", "+573001234567"],
    ["300-123-4567", "+573001234567"],
    ["(300) 123 4567", "+573001234567"],
    ["+57 300 123 4567", "+573001234567"],
    ["573001234567", "+573001234567"],
    ["0057 300 123 4567", "+573001234567"],
    ["+593 99 123 4567", "+593991234567"],
    ["00593991234567", "+593991234567"],
    ["+1 305 555 0101", "+13055550101"],
    ["6011234567", null], // fijo de Colombia: no es celular
    ["+57 601 123 4567", null],
    ["57601123456", null],
    ["123", null],
    ["", null],
    ["   ", null],
    [null, null],
    [undefined, null],
    ["hola", null],
    ["+0 123 4567 89", null],
  ];
  for (const [entrada, esperado] of casos) assert.equal(normalizarCelular(entrada), esperado, `normalizarCelular(${JSON.stringify(entrada)})`);
});

test("Asistente: celular legible, estados y cupo", () => {
  assert.equal(celularLegible("+573001234567"), "+57 300 123 4567");
  assert.equal(celularLegible("+593991234567"), "+593991234567");
  assert.equal(celularLegible(null), "Sin celular");
  assert.equal(esEstadoContacto("con_persona"), true);
  assert.equal(esEstadoContacto("otro"), false);
  assert.equal(esEstadoContacto(null), false);
  for (const e of ESTADOS_CONTACTO) assert.ok(ESTADO_CONTACTO[e].titulo && ESTADO_CONTACTO[e].detalle && ESTADO_CONTACTO[e].escena, e);
  assert.equal(textoCupo({ con_plan: false, tope: 5, usadas: 2 }), "Lleva 2 de 5 preguntas en total (sin plan)");
  assert.equal(textoCupo({ con_plan: true, tope: 15, usadas: 20 }), "Hoy lleva 15 de 15 preguntas (con plan)");
});

test("Asistente: la base dice lo mismo que la app (estados y topes)", () => {
  assert.equal(TOPE_SIN_PLAN, 5);
  assert.equal(TOPE_CON_PLAN_DIA, 15);
  assert.match(SQL, new RegExp(`case when c\\.con_plan then ${TOPE_CON_PLAN_DIA} else ${TOPE_SIN_PLAN} end`));
  const lista = ESTADOS_CONTACTO.map((e) => `'${e}'`).join(", ");
  assert.ok(SQL.includes(`estado in (${lista})`), "el check de bot_contactos.estado");
  assert.ok(SQL.includes(`p_estado not in (${lista})`), "admin_bot_cambiar_estado");
});

test("Asistente: seguridad de la migración (solo superadmin lee, solo el servidor escribe, nada para anon)", () => {
  for (const tabla of ["bot_contactos", "bot_mensajes", "bot_notas"]) {
    assert.ok(SQL.includes(`alter table public.${tabla} enable row level security;`), `RLS en ${tabla}`);
    assert.match(SQL, new RegExp(`create policy ${tabla}_superadmin_lee on public\\.${tabla} for select to authenticated using \\(\\(select private\\.es_admin_plataforma\\(\\)\\)\\);`));
    assert.doesNotMatch(SQL, new RegExp(`create policy [a-z_]+ on public\\.${tabla} for (insert|update|delete|all)`), `sin políticas de escritura en ${tabla}`);
  }
  assert.ok(SQL.includes("revoke all on public.bot_contactos, public.bot_mensajes, public.bot_notas from anon, authenticated;"));
  assert.doesNotMatch(SQL, /grant [^;]* to anon/, "nada para anon");
  for (const fn of ["bot_identificar", "bot_reservar_pregunta", "bot_guardar_respuesta", "bot_pasar_a_persona"]) {
    assert.match(SQL, new RegExp(`revoke execute on function public\\.${fn}\\([^)]*\\) from public, anon, authenticated;`), `${fn}: sin permiso para la app`);
    assert.match(SQL, new RegExp(`grant execute on function public\\.${fn}\\([^)]*\\) to service_role;`), `${fn}: solo service_role`);
  }
  // Toda función del superadmin valida quién llama.
  const admin = [...SQL.matchAll(/create function public\.(admin_bot_[a-z_]+)\([\s\S]*?\$\$;/g)];
  assert.equal(admin.length, 7);
  for (const [cuerpo, nombre] of admin) assert.ok(cuerpo.includes("perform private.exigir_admin_plataforma();"), `${nombre} valida al superadmin`);
  // Nadie toma el contacto de otra cuenta: la cuenta solo se pone si el contacto no tenía, y con sesión no se adopta el celular de otra cuenta.
  assert.ok(SQL.includes("user_id = case when bc.user_id is null and bc.vinculo is distinct from 'manual' then v_user else bc.user_id end"));
  assert.ok(SQL.includes("(p_user is null or bc.user_id is null or bc.user_id = p_user)"));
  // Toda función security definer fija el search_path vacío.
  for (const m of SQL.matchAll(/security definer( set search_path = ''|)/g)) assert.equal(m[1], " set search_path = ''");
});
