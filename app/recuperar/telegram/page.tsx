import type { Metadata } from "next";
import Link from "next/link";
import { Send } from "lucide-react";
import { EnlaceBoton } from "@/components/Boton";
import { PantallaAuth } from "@/components/PantallaAuth";
import { TELEGRAM_BOT } from "@/lib/env";
import { CORREO_SOPORTE, HORARIO_SOPORTE } from "@/lib/contacto";
import { enlaceClave } from "@/lib/notificaciones/enlace";

export const metadata: Metadata = { title: "Sin acceso a tu correo" };

const PASOS = [
  "Toca «Abrir Telegram»: se abre el chat de Apriscol (si te lo pide, toca «Iniciar»). También puedes escribirle /clave.",
  "En la respuesta, toca «Elegir contraseña nueva» y escríbela dos veces.",
  "Vuelve aquí y entra con tu correo de siempre y la contraseña nueva.",
];

/**
 * Para quien ya no puede abrir su correo: si conectó Telegram, el bot le manda un botón que abre «Elegir contraseña nueva» con su sesión (la firma de Telegram y el
 * vínculo del chat dicen quién es). Esta pantalla no recibe ni revela nada: no pide el correo, así que no dice si una cuenta existe.
 */
export default function PaginaRecuperarPorTelegram() {
  return (
    <PantallaAuth titulo="Sin acceso a tu correo" subtitulo="Si conectaste Apriscol con Telegram, desde ahí eliges una contraseña nueva en un minuto.">
      <div className="space-y-5">
        <ol className="space-y-3">
          {PASOS.map((paso, i) => (
            <li key={paso} className="flex min-w-0 gap-3">
              <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-musgo/12 text-[0.875rem] font-semibold text-musgo">
                {i + 1}
              </span>
              <span className="min-w-0 text-[1rem] [overflow-wrap:anywhere]">{paso}</span>
            </li>
          ))}
        </ol>

        <EnlaceBoton href={enlaceClave(TELEGRAM_BOT)}>
          <Send aria-hidden className="size-5" strokeWidth={1.75} />
          Abrir Telegram
        </EnlaceBoton>

        <p className="text-[0.9375rem] text-humo [overflow-wrap:anywhere]">
          ¿Nunca conectaste Telegram? Escríbenos desde otro correo a{" "}
          <a href={`mailto:${CORREO_SOPORTE}`} className="font-semibold text-musgo underline underline-offset-4">
            {CORREO_SOPORTE}
          </a>{" "}
          ({HORARIO_SOPORTE}) y te ayudamos a recuperar tu cuenta.
        </p>

        <p className="text-center">
          <Link href="/login" className="inline-flex min-h-11 items-center px-2 text-[0.9375rem] font-semibold text-musgo underline-offset-4 hover:underline">
            Volver a entrar
          </Link>
        </p>
      </div>
    </PantallaAuth>
  );
}
