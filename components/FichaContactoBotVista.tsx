import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Insignia } from "@/components/Insignia";
import { Tarjeta } from "@/components/Tarjeta";
import { CambiarEstadoContacto, ConversacionContacto, NuevaNotaContacto, VincularCuentaContacto } from "@/components/FichaContactoBot";
import type { cargarMensajes as CargarMensajes } from "@/app/(admin)/admin/asistente/actions";
import { ESTADO_CONTACTO, ETIQUETA_CANAL, ETIQUETA_VINCULO, celularLegible, textoCupo, type FichaContactoBot } from "@/lib/asistente/crm";
import { fechaHoraBogota } from "@/lib/fechas";
import { ETIQUETA_ROL } from "@/lib/permisos";
import { nombrePlan } from "@/lib/planes";
import type { PlanId, RolFinca } from "@/lib/tipos";

const ESTADO_PLAN: Record<string, string> = { vigente: "Al día", por_vencer: "Por vencer", gracia: "Solo lectura", bloqueada: "Bloqueada", pendiente: "Sin activar" };

function Dato({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
      <dt className="shrink-0 text-sm text-humo">{etiqueta}</dt>
      <dd className="min-w-0 text-[0.9375rem] font-semibold [overflow-wrap:anywhere] sm:text-right">{children}</dd>
    </div>
  );
}

/**
 * La ficha de un contacto del asistente (sin cargar datos: los recibe ya leídos): datos y cupo, cuenta vinculada, estado de seguimiento, notas y la
 * conversación. Sin `"use client"` para dibujarse desde la página del servidor; `cargarMensajes` solo se cambia en pruebas con datos de mentira.
 */
export function FichaContactoBotVista({ c, cargarMensajes }: { c: FichaContactoBot; cargarMensajes?: typeof CargarMensajes }) {
  const est = ESTADO_CONTACTO[c.estado];
  return (
    <div className="space-y-3.5 lg:columns-2 lg:gap-3.5 lg:[&>*]:mb-3.5 lg:[&>*]:break-inside-avoid">
      <Tarjeta titulo="Datos" acciones={<Insignia tono={est.tono}>{est.titulo}</Insignia>}>
        <dl className="divide-y divide-arena">
          <Dato etiqueta="Llegó por">{ETIQUETA_CANAL[c.canal_origen] ?? c.canal_origen}</Dato>
          <Dato etiqueta="Primera vez">{fechaHoraBogota(c.primera_vez)}</Dato>
          <Dato etiqueta="Última vez">{fechaHoraBogota(c.ultima_vez)}</Dato>
          <Dato etiqueta="Preguntas respondidas">{c.preguntas.toLocaleString("es-CO")}</Dato>
          <Dato etiqueta="Cupo">{textoCupo(c.cupo)}</Dato>
          <Dato etiqueta="Aviso de datos">
            {c.aviso_version && c.aviso_aceptado_en
              ? `Versión «${c.aviso_version}», ${fechaHoraBogota(c.aviso_aceptado_en)}${c.aviso_canal ? ` (${ETIQUETA_CANAL[c.aviso_canal] ?? c.aviso_canal})` : ""}`
              : "Sin constancia"}
          </Dato>
        </dl>
      </Tarjeta>

      <Tarjeta titulo="Cuenta de Apriscol">
        <div className="space-y-3">
          {c.cuenta ? (
            <>
              <dl className="divide-y divide-arena">
                <Dato etiqueta="Correo">{c.cuenta.email || "—"}</Dato>
                {c.cuenta.nombre ? <Dato etiqueta="Nombre">{c.cuenta.nombre}</Dato> : null}
                <Dato etiqueta="Celular del perfil">{c.cuenta.celular ? celularLegible(c.cuenta.celular) : "No lo ha escrito"}</Dato>
                {c.vinculo ? <Dato etiqueta="Vínculo">{ETIQUETA_VINCULO[c.vinculo] ?? c.vinculo}</Dato> : null}
              </dl>
              {c.cuenta.fincas.length ? (
                <ul className="space-y-2">
                  {c.cuenta.fincas.map((f) => (
                    <li key={f.id}>
                      <Link href={`/admin/fincas/${f.id}`} className="flex min-h-12 min-w-0 items-center gap-3 rounded-2xl bg-arena/40 px-3.5 py-2">
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold [overflow-wrap:anywhere]">{f.nombre}</span>
                          <span className="block text-xs text-humo">
                            {ETIQUETA_ROL[f.rol as RolFinca] ?? f.rol} · Plan {nombrePlan(f.plan as PlanId)} · {ESTADO_PLAN[f.estado] ?? f.estado}
                          </span>
                        </span>
                        <ChevronRight className="size-5 shrink-0 text-humo" strokeWidth={1.75} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-humo">La cuenta no tiene fincas.</p>
              )}
            </>
          ) : (
            <p className="text-[0.9375rem] text-humo">No está vinculado a ninguna cuenta: el asistente lo trata como alguien sin plan (5 preguntas en total).</p>
          )}
          <VincularCuentaContacto id={c.id} vinculada={Boolean(c.cuenta)} puedeQuitar={Boolean(c.celular)} />
        </div>
      </Tarjeta>

      <Tarjeta titulo="Estado del seguimiento">
        <CambiarEstadoContacto id={c.id} estado={c.estado} />
      </Tarjeta>

      <Tarjeta titulo="Notas">
        <div className="space-y-3">
          <NuevaNotaContacto id={c.id} />
          {c.notas.length ? (
            <ul className="space-y-2">
              {c.notas.map((n) => (
                <li key={n.id} className="min-w-0 space-y-1 rounded-2xl bg-arena/40 p-3">
                  <p className="whitespace-pre-line text-[0.9375rem] [overflow-wrap:anywhere]">{n.texto}</p>
                  <p className="text-xs text-humo [overflow-wrap:anywhere]">
                    {fechaHoraBogota(n.created_at)} · {n.del_bot ? "el asistente" : n.autor_email || "—"}
                  </p>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Tarjeta>

      <section className="space-y-2.5 lg:[column-span:all]" aria-labelledby="titulo-conversacion">
        <h2 id="titulo-conversacion" className="pt-2 font-display text-xl font-semibold">
          Conversación
        </h2>
        <ConversacionContacto id={c.id} cargarMensajes={cargarMensajes} />
      </section>
    </div>
  );
}
