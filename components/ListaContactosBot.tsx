"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ChevronRight, MessagesSquare } from "lucide-react";
import { CampoBusqueda } from "@/components/CampoBusqueda";
import { EstadoVacio } from "@/components/EstadoVacio";
import { Insignia } from "@/components/Insignia";
import { ListaEscalable } from "@/components/ListaEscalable";
import { FilaTarjetas, TarjetaOpcion } from "@/components/TarjetaOpcion";
import { cargarContactos } from "@/app/(admin)/admin/asistente/actions";
import { ESCENA_TODOS_CONTACTOS, ESTADO_CONTACTO, ESTADOS_CONTACTO, ETIQUETA_CANAL, celularLegible, type EstadoContacto, type FilaContactoBot, type ResumenBot } from "@/lib/asistente/crm";
import { fechaHoraBogota } from "@/lib/fechas";

const num = (n: number) => n.toLocaleString("es-CO");

/** Superadmin: los contactos del asistente, con filtro por estado (tarjetas), búsqueda por celular, nombre o correo y carga por tramos. */
export function ListaContactosBot({ resumen, cargarContactos: cargarTramo = cargarContactos }: { resumen: ResumenBot; /** Solo para pruebas con datos de mentira. */ cargarContactos?: typeof cargarContactos }) {
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState<EstadoContacto | null>(null);
  // Estable mientras no cambie la búsqueda ni el filtro: la lista vuelve a cargar si esta función cambia.
  const cargar = useCallback((desde: number, cantidad: number) => cargarTramo(texto, estado, desde, cantidad), [cargarTramo, texto, estado]);

  if (resumen.total === 0) {
    return (
      <EstadoVacio
        icono={<MessagesSquare strokeWidth={1.75} />}
        titulo="Todavía nadie ha hablado con el asistente"
        descripcion="Cuando alguien escriba en el chat de la web (y después por WhatsApp), aparecerá aquí con su celular, sus preguntas y las respuestas."
      />
    );
  }

  return (
    <div className="space-y-3">
      <FilaTarjetas etiqueta="Filtrar por estado">
        <TarjetaOpcion escena={ESCENA_TODOS_CONTACTOS} titulo="Todos" detalle="Cada persona que habló con el asistente" dato={num(resumen.total)} activo={estado === null} onClick={() => setEstado(null)} />
        {ESTADOS_CONTACTO.map((e) => (
          <TarjetaOpcion
            key={e}
            escena={ESTADO_CONTACTO[e].escena}
            titulo={ESTADO_CONTACTO[e].titulo}
            detalle={ESTADO_CONTACTO[e].detalle}
            dato={num(resumen.por_estado[e] ?? 0)}
            activo={estado === e}
            onClick={() => setEstado(estado === e ? null : e)}
          />
        ))}
      </FilaTarjetas>
      <CampoBusqueda onBuscar={setTexto} placeholder="Buscar celular, nombre o correo" />
      <ListaEscalable<FilaContactoBot>
        key={`${estado ?? "todos"}|${texto}`}
        cargar={cargar}
        clave={(c) => c.id}
        rejilla="grid-cols-1 lg:grid-cols-2"
        vacio={<p className="text-sm text-humo">{texto ? "No hay contactos con ese celular, nombre o correo." : "No hay contactos en este estado."}</p>}
        fila={(c) => <FilaContacto c={c} />}
      />
    </div>
  );
}

function FilaContacto({ c }: { c: FilaContactoBot }) {
  const est = ESTADO_CONTACTO[c.estado];
  return (
    <Link href={`/admin/asistente/${c.id}`} className="flex min-w-0 items-center gap-3 rounded-2xl bg-papel p-3.5 ring-1 ring-arena transition active:scale-[0.99]">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="font-semibold tabular-nums [overflow-wrap:anywhere]">{celularLegible(c.celular)}</p>
          <Insignia tono={est.tono}>{est.titulo}</Insignia>
          {c.con_plan ? <Insignia tono="ok">Con plan</Insignia> : null}
        </div>
        {c.nombre || c.cuenta_email ? <p className="text-sm [overflow-wrap:anywhere]">{[c.nombre, c.cuenta_email].filter(Boolean).join(" · ")}</p> : null}
        <p className="text-xs text-humo [overflow-wrap:anywhere]">
          {c.preguntas === 1 ? "1 pregunta" : `${num(c.preguntas)} preguntas`} · última vez {fechaHoraBogota(c.ultima_vez)} · {ETIQUETA_CANAL[c.canal_origen] ?? c.canal_origen}
        </p>
      </div>
      <ChevronRight className="size-5 shrink-0 text-humo" strokeWidth={1.75} />
    </Link>
  );
}
