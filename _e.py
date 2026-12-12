def r(p): return open(p,encoding='utf-8').read()
def w(p,s): open(p,'w',encoding='utf-8').write(s)
def edit(p, *pairs):
    s=r(p)
    for a,b in pairs:
        assert a in s,(p,a[:80]); s=s.replace(a,b,1)
    w(p,s)

# Migración (igual a la aplicada)
base=r('supabase/migrations/'+__import__('os').listdir('supabase/migrations')[0]) if False else None
w('supabase/migrations/20261212075402_plan_del_afiliado_es_hacienda.sql', """-- El afiliado a FEDEANCO (finca con tarifa de afiliado) paga Hacienda a US$ 20: lo que renueve o pida es ese plan, tenga hoy el que tenga.
create or replace function public.solicitar_renovacion_plan(p_finca uuid, p_periodo text default 'mensual') returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_actual text;
  v_tarifa text;
begin
  if auth.uid() is null or private.rol_en(p_finca) is distinct from 'propietario' then
    raise exception 'Solo el propietario de la finca puede renovar el plan.' using errcode = 'insufficient_privilege';
  end if;
  if p_periodo not in ('mensual', 'anual') then
    raise exception 'El periodo de pago no es válido.';
  end if;
  select f.plan, f.tarifa into v_actual, v_tarifa from public.fincas f where f.id = p_finca;
  insert into public.solicitudes_plan as s (finca_id, user_id, plan_actual, plan_nuevo, periodo)
  values (p_finca, auth.uid(), v_actual, case when v_tarifa = 'afiliado_fedeanco' then 'hacienda' else v_actual end, p_periodo)
  on conflict (finca_id) where estado = 'pendiente'
  do update set periodo = excluded.periodo, user_id = excluded.user_id, created_at = now(),
                plan_nuevo = case when v_tarifa = 'afiliado_fedeanco' then excluded.plan_nuevo else s.plan_nuevo end;
end;
$$;

create or replace function public.solicitar_mejora_plan(p_finca uuid, p_plan text, p_periodo text default 'mensual') returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_actual text;
  v_tarifa text;
begin
  if auth.uid() is null or private.rol_en(p_finca) is distinct from 'propietario' then
    raise exception 'Solo el propietario de la finca puede mejorar el plan.' using errcode = 'insufficient_privilege';
  end if;
  if p_periodo not in ('mensual', 'anual') then
    raise exception 'El periodo de pago no es válido.';
  end if;
  if private.plan_rango(p_plan) = 0 then
    raise exception 'Ese plan no existe.';
  end if;
  select f.plan, f.tarifa into v_actual, v_tarifa from public.fincas f where f.id = p_finca;
  if v_tarifa = 'afiliado_fedeanco' and p_plan <> 'hacienda' then
    raise exception 'Como afiliado a FEDEANCO tu plan es el de afiliado; no se cambia a otro.';
  end if;
  if private.plan_rango(p_plan) <= private.plan_rango(v_actual) then
    raise exception 'Solo puedes mejorar hacia un plan superior al tuyo.';
  end if;
  insert into public.solicitudes_plan (finca_id, user_id, plan_actual, plan_nuevo, periodo)
  values (p_finca, auth.uid(), v_actual, p_plan, p_periodo)
  on conflict (finca_id) where estado = 'pendiente'
  do update set plan_nuevo = excluded.plan_nuevo, plan_actual = excluded.plan_actual, periodo = excluded.periodo,
                user_id = excluded.user_id, created_at = now();
end;
$$;
""")

edit('lib/planes.ts',('export const DESCUENTO_ANUAL = 0.2;','''/** El plan que se le cobra a una finca: el afiliado a FEDEANCO paga el de afiliado (Hacienda), tenga hoy el que tenga. */
export const planQuePaga = (plan: PlanId, tarifa: Tarifa = "estandar"): PlanId => (tarifa === "afiliado_fedeanco" ? "hacienda" : plan);

export const DESCUENTO_ANUAL = 0.2;'''))

# Cobranza y botones del superadmin
edit('lib/cobranza.ts',
 ('import { nombrePlan, planPorId, precioMes, usd } from "@/lib/planes";','import { nombrePlan, planPorId, planQuePaga, precioMes, usd } from "@/lib/planes";'),
 ('  const plan = planPorId(f.plan);\n','  const plan = planPorId(planQuePaga(f.plan, f.tarifa));\n'),
 ('const precio = `El plan ${nombrePlan(f.plan)} cuesta','const precio = `El plan ${plan.nombre} cuesta'))
s=r('components/ListaVigencias.tsx')
s=s.replace('<ConfirmarPago fincaId={f.finca_id} plan={f.plan}','<ConfirmarPago fincaId={f.finca_id} plan={planQuePaga(f.plan, f.tarifa)}')
import re
s,n=re.subn(r'import \{([^}]*)\bnombrePlan\b([^}]*)\} from "@/lib/planes";',lambda m:'import {'+m[1]+'nombrePlan, planQuePaga'+m[2]+'} from "@/lib/planes";',s,1); assert n==1
w('components/ListaVigencias.tsx',s)
s=r('components/FichaFincaVista.tsx')
s=s.replace('<AccionVigencia fincaId={finca.id} plan={finca.plan}','<AccionVigencia fincaId={finca.id} plan={planQuePaga(finca.plan, tarifa)}')
s,n=re.subn(r'import \{([^}]*)\bnombrePlan\b([^}]*)\} from "@/lib/planes";',lambda m:'import {'+m[1]+'nombrePlan, planQuePaga'+m[2]+'} from "@/lib/planes";',s,1); assert n==1
w('components/FichaFincaVista.tsx',s)

# Plan vencido: al afiliado se le ofrece el de afiliado
edit('app/plan-vencido/page.tsx',
 ('import { pesos, planPorId, precioMes, usd } from "@/lib/planes";','import { pesos, planPorId, planQuePaga, precioMes, usd } from "@/lib/planes";'),
 ('const plan = planPorId(finca.plan);','const plan = planPorId(planQuePaga(finca.plan, finca.tarifa));'))

# Aviso de 7 días
edit('components/AvisoVigencia.tsx',
 ('export function AvisoVigencia({ estado, venceEn }: { estado: EstadoPlan; venceEn: string | null }) {','export function AvisoVigencia({ estado, venceEn, afiliado = false }: { estado: EstadoPlan; venceEn: string | null; afiliado?: boolean }) {'),
 ('''          Tu plan vence el {formatoFecha(venceEn, corta)}. Después''','''          {afiliado ? `Se acerca tu pago de afiliado (US$ ${PRECIO_AFILIADO_FEDEANCO} al mes): lo pagado llega hasta el ${formatoFecha(venceEn, corta)}.` : `Tu plan vence el ${formatoFecha(venceEn, corta)}.`} Después'''),
 ('import { formatoFecha } from "@/lib/fechas";\n','import { formatoFecha } from "@/lib/fechas";\nimport { PRECIO_AFILIADO_FEDEANCO } from "@/lib/planes";\n'))

edit('app/(app)/layout.tsx',
 ('<AvisoVigencia estado={estado} venceEn={finca.plan_vence_en} />','''<AvisoVigencia estado={estado} venceEn={finca.plan_vence_en} afiliado={finca.tarifa === "afiliado_fedeanco"} />
          {/* Con la afiliación aprobada y sin terminar sus datos: se le lleva a completarlos (y luego a pagar). */}
          {rol === "propietario" && fincas.every((f) => f.tarifa !== "afiliado_fedeanco") ? <AvisoAfiliacionAprobada /> : null}'''),
 ('visibilidad={visibilidadMenu(rol, finca.plan, finca.especies)}','visibilidad={visibilidadMenu(rol, finca.plan, finca.especies, finca.tarifa)}'),
 ('import { AvisoVigencia } from "@/components/AvisoVigencia";\n','import { AvisoAfiliacionAprobada } from "@/components/AvisoAfiliacionAprobada";\nimport { AvisoVigencia } from "@/components/AvisoVigencia";\n'))

w('components/AvisoAfiliacionAprobada.tsx','''import Link from "next/link";
import { Aviso } from "@/components/Aviso";
import { crearClienteServidor } from "@/lib/supabase/server";

/** Quien ya usa la app y le aprobaron la afiliación: aviso para completar sus datos; al enviarlos pasa a pagar su plan de afiliado. */
export async function AvisoAfiliacionAprobada() {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.rpc("mis_datos_afiliado_nuevo");
  if (!data) return null;
  const completos = Boolean((data as { inventario?: unknown }).inventario);
  return (
    <Aviso tipo="info" className="mt-3">
      Tu afiliación a FEDEANCO fue aprobada.{" "}
      <Link href={completos ? "/onboarding/afiliarme/entrar" : "/onboarding/afiliarme/datos"} className="font-semibold underline underline-offset-4">
        {completos ? "Continuar" : "Completa tus datos"}
      </Link>
    </Aviso>
  );
}
''')

# Menú y «Más»
edit('lib/menu.ts',
 ('export function visibilidadMenu(rol: RolFinca, plan: PlanId, especies: Especie[] = []): VisibilidadMenu {','export function visibilidadMenu(rol: RolFinca, plan: PlanId, especies: Especie[] = [], tarifa: Tarifa = "estandar"): VisibilidadMenu {'),
 ('planMejorable: plan !== "hacienda",','// El afiliado a FEDEANCO tiene su plan de afiliado: no se le ofrece cambiarlo.\n    planMejorable: plan !== "hacienda" && tarifa !== "afiliado_fedeanco",'))
s=r('lib/menu.ts'); s,n=re.subn(r'import type \{([^}]*)\bPlanId\b([^}]*)\} from "@/lib/tipos";',lambda m:'import type {'+m[1]+'PlanId'+m[2].rstrip()+', Tarifa } from "@/lib/tipos";',s,1); assert n==1; w('lib/menu.ts',s)
edit('app/(app)/mas/page.tsx',
 ('const visibilidad = visibilidadMenu(rol, finca.plan, finca.especies);','const visibilidad = visibilidadMenu(rol, finca.plan, finca.especies, finca.tarifa);\n  const afiliado = finca.tarifa === "afiliado_fedeanco";'),
 ('aria-label={`Plan ${nombrePlan(finca.plan)}: ver y cambiar el plan de esta finca`}','aria-label={`Plan ${nombrePlan(finca.plan)}: ${afiliado ? "ver el plan de esta finca" : "ver y cambiar el plan de esta finca"}`}'),
 ('Plan {nombrePlan(finca.plan)} · Cambiar <ChevronRight','Plan {nombrePlan(finca.plan)} · {afiliado ? "Ver" : "Cambiar"} <ChevronRight'))

# Pantalla del plan
edit('app/(app)/mas/plan/page.tsx',
 ('import { MejorarPlan } from "@/components/MejorarPlan";\n','import { MejorarPlan } from "@/components/MejorarPlan";\nimport { PlanAfiliado } from "@/components/PlanAfiliado";\n'),
 ('  const superiores = planesSuperiores(finca.plan);\n','  const superiores = planesSuperiores(finca.plan);\n  const afiliado = finca.tarifa === "afiliado_fedeanco";\n'),
 ('{planElegido && rol === "propietario" ? (','{planElegido && rol === "propietario" && !afiliado ? ('),
 ('<Aviso tipo="info">Solo el propietario de la finca puede mejorar el plan. Pídele que lo haga desde «Más → Mejorar mi plan».</Aviso>\n        ) : superiores.length === 0 ? (','''<Aviso tipo="info">Solo el propietario de la finca puede mejorar el plan. Pídele que lo haga desde «Más → Mejorar mi plan».</Aviso>
        ) : afiliado ? (
          <>
            <PlanAfiliado
              pagado={finca.plan === "hacienda"}
              planActual={actual.nombre}
              venceEn={finca.plan_vence_en}
              hoy={hoyBogota()}
              mensual={usd(precioMes(planPorId("hacienda"), false, numeroFinca, finca.tarifa))}
              pendiente={Boolean(pendiente)}
            />
            {pendiente ? (
              <PagoNequi
                titulo={`Tu pago de afiliado · ${pendiente.periodo === "anual" ? "anual" : "mensual"}`}
                monto={montoPendiente.texto}
                pesos={montoPendiente.pesos}
                nequi={datosNequi()}
                referencia={`${finca.nombre} · ${user.email ?? ""}`.trim()}
              />
            ) : null}
          </>
        ) : superiores.length === 0 ? ('''),
 ('import { formatoFecha } from "@/lib/fechas";','import { formatoFecha, hoyBogota } from "@/lib/fechas";'))

w('components/PlanAfiliado.tsx','''"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { Boton } from "@/components/Boton";
import { Tarjeta } from "@/components/Tarjeta";
import { pagarPlanAfiliado } from "@/app/(app)/mas/plan/actions";
import { formatoFecha } from "@/lib/fechas";

/**
 * El plan del afiliado a FEDEANCO: no se cambia. Lo que ya pagó se respeta hasta su fecha y lo que pague ahora cuenta desde ese día.
 * `pagado`: ya está en el plan de afiliado; `pendiente`: ya pidió el pago (los datos de Nequi van debajo).
 */
export function PlanAfiliado({ pagado, planActual, venceEn, hoy, mensual, pendiente }: { pagado: boolean; planActual: string; venceEn: string | null; hoy: string; mensual: string; pendiente: boolean }) {
  const router = useRouter();
  const [enviando, iniciar] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const hasta = venceEn && venceEn >= hoy ? formatoFecha(venceEn, { day: "numeric", month: "long", year: "numeric" }) : null;

  return (
    <Tarjeta titulo="Tu plan como afiliado a FEDEANCO">
      <div className="space-y-3">
        <p className="text-[0.9375rem]">
          Por usar la app pagas <span className="font-semibold">{mensual} al mes</span> (plan de afiliado, con todo lo de Hacienda).
        </p>
        {hasta ? (
          <p className="text-[0.9375rem] text-humo">
            {pagado ? `Lo que tienes pagado llega hasta el ${hasta}.` : `Tu plan ${planActual} sigue pagado hasta el ${hasta}. Lo que pagues ahora cuenta desde ese día: no pierdes nada.`}
          </p>
        ) : null}
        {!pagado && !pendiente ? (
          <Boton
            type="button"
            pendiente={enviando}
            cargando="Un momento…"
            onClick={() =>
              iniciar(async () => {
                setError(null);
                const r = await pagarPlanAfiliado();
                if (!r.ok) return setError(r.error);
                router.refresh();
              })
            }
          >
            Pagar {mensual}
          </Boton>
        ) : null}
        {error ? <Aviso tipo="error">{error}</Aviso> : null}
      </div>
    </Tarjeta>
  );
}
''')

s=r('app/(app)/mas/plan/actions.ts')
s+='''
/** El afiliado a FEDEANCO pide pagar su plan de afiliado (un mes). La base pone el plan de afiliado; al confirmar el pago se suma desde lo ya pagado. */
export async function pagarPlanAfiliado(): Promise<{ ok: true } | { ok: false; error: string }> {
  const { finca, rol } = await obtenerContexto();
  if (rol !== "propietario") return { ok: false, error: "Solo el propietario de la finca puede pagar el plan." };
  if (finca.tarifa !== "afiliado_fedeanco") return { ok: false, error: "Este pago es el de los afiliados a FEDEANCO." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("solicitar_renovacion_plan", { p_finca: finca.id, p_periodo: "mensual" });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  revalidatePath("/mas/plan");
  return { ok: true };
}
'''
w('app/(app)/mas/plan/actions.ts',s)

# Al terminar los datos: se le lleva a pagar
s=r('lib/finca-afiliado.ts')
i=s.index('/**')
j=s.index('export async function crearFincaDelAfiliado')
s=s[:i]+'''/**
 * El afiliado que ya envió toda su información: queda con su finca (se crea una sola vez, o se usa la que ya tenía) con lo que guardó. La base devuelve los nombres
 * del DIVIPOLA en mayúsculas y aquí se pasan a los de las listas de la app. La primera vez que su finca queda como afiliada se deja pedido el pago del plan de
 * afiliado y `destino` es la pantalla de pago; después, la app. `error` es el mensaje si no se pudo.
 */
'''+s[j:]
s=s.replace('Promise<string | null> {','Promise<{ error: string | null; destino: string }> {')
s=s.replace('  const { error } = await supabase.rpc("crear_mi_finca_afiliado", { p_departamento: departamento, p_municipio: municipio });\n  return error ? mensajeAmigable(error.message) : null;','''  const { data: antes } = await supabase.from("fincas").select("id").eq("tarifa", "afiliado_fedeanco");
  const { data: fincaId, error } = await supabase.rpc("crear_mi_finca_afiliado", { p_departamento: departamento, p_municipio: municipio });
  if (error) return { error: mensajeAmigable(error.message), destino: "/" };
  if (!fincaId || antes?.some((f) => f.id === fincaId)) return { error: null, destino: "/" };
  // Si el pago no se puede pedir aquí, igual entra: en «Plan de esta finca» tiene el botón.
  const { error: sinPago } = await supabase.rpc("solicitar_renovacion_plan", { p_finca: fincaId, p_periodo: "mensual" });
  return { error: null, destino: sinPago ? "/" : "/mas/plan" };''')
w('lib/finca-afiliado.ts',s)
edit('app/onboarding/afiliarme/entrar/route.ts',
 ('const error = await crearFincaDelAfiliado','const { error, destino } = await crearFincaDelAfiliado'),
 ('redirect(error ? "/onboarding/afiliarme/datos?paso=inventario" : "/");','redirect(error ? "/onboarding/afiliarme/datos?paso=inventario" : destino);'))
edit('app/onboarding/afiliarme/actions.ts',
 ('''  const sinFinca = await crearFincaDelAfiliado(supabase);
  if (sinFinca) return { ok: false, error: sinFinca };
  revalidatePath("/", "layout");
  return { ok: true };''','''  const { error: sinFinca, destino } = await crearFincaDelAfiliado(supabase);
  if (sinFinca) return { ok: false, error: sinFinca };
  revalidatePath("/", "layout");
  return { ok: true, destino };'''))
s=r('app/onboarding/afiliarme/actions.ts')
m=re.search(r'export type ResultadoPaso = [^\n]*\n',s); assert m
print(m[0])
s=s.replace(m[0],m[0].replace('{ ok: true }','{ ok: true; destino?: string }'))
w('app/onboarding/afiliarme/actions.ts',s)
edit('components/FormInventarioAfiliado.tsx',('if (r.ok) router.push("/");','if (r.ok) router.push(r.destino ?? "/");'))

edit('lib/ayuda-pantallas.ts',
 ('el equipo de Apriscol confirma el pago y activa el plan." },\n      { titulo: "Vigencia", texto: "Te avisamos','el equipo de Apriscol confirma el pago y activa el plan. El afiliado a FEDEANCO no cambia de plan: paga el de afiliado desde que se acaba lo que ya tenía pagado." },\n      { titulo: "Vigencia", texto: "Te avisamos'))

s=r('docs/modulos/vigencia-plan.md').rstrip('\n')+'\n\n**Afiliado a FEDEANCO (decisión del dueño):** antes de afiliarse conserva el plan que eligió; afiliado (finca con `tarifa = afiliado_fedeanco`) su plan es el de afiliado (Hacienda, US$ 20 al mes, `planQuePaga`) y no puede cambiarlo. Al terminar sus datos se le deja pedido el pago y se le lleva a «Plan de esta finca»; lo que pague se suma desde el último día ya pagado (`admin_confirmar_pago`), y la finca pasa a Hacienda al confirmarse. `solicitar_renovacion_plan` pide siempre ese plan para el afiliado. El aviso de 7 días sale a todas las fincas con fecha de vencimiento; las que no tienen fecha no reciben aviso.\n'
w('docs/modulos/vigencia-plan.md',s)

s=r('tests/afiliacion.test.mjs').rstrip('\n')+'''

test("plan del afiliado: es el de afiliado, no se cambia, y al terminar sus datos se le lleva a pagarlo", () => {
  assert.equal(planQuePaga("cria", "afiliado_fedeanco"), "hacienda");
  assert.equal(planQuePaga("cria", "estandar"), "cria");
  assert.equal(visibilidadMenu("propietario", "cria", [], "afiliado_fedeanco").planMejorable, false);
  assert.equal(visibilidadMenu("propietario", "cria").planMejorable, true);
  assert.match(leer("lib/finca-afiliado.ts"), /solicitar_renovacion_plan/);
  assert.match(leer("app/(app)/mas/plan/page.tsx"), /afiliado \\? \\(\\s*<>\\s*<PlanAfiliado/);
});
'''
w('tests/afiliacion.test.mjs',s+'\n')
