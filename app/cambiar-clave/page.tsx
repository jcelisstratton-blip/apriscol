import type { Metadata } from "next";
import { FormClave } from "@/components/FormClave";
import { PantallaAuth } from "@/components/PantallaAuth";
import { obtenerUsuario } from "@/lib/contexto";

export const metadata: Metadata = { title: "Contraseña nueva" };

export default async function PaginaCambiarClave({ searchParams }: { searchParams: Promise<{ desde?: string }> }) {
  const user = await obtenerUsuario();
  const { desde } = await searchParams;
  // Desde Telegram (quien perdió su correo): la sesión abierta está dentro de Telegram, así que se recuerda dónde usar la contraseña.
  const subtitulo =
    desde === "telegram"
      ? `Para la cuenta ${user.email}. Después abre Apriscol en tu navegador y entra con ese correo y la contraseña nueva.`
      : `Para la cuenta ${user.email}. Después sigues entrando con ella.`;
  return (
    <PantallaAuth titulo="Elige tu contraseña nueva" subtitulo={subtitulo}>
      <FormClave />
    </PantallaAuth>
  );
}
