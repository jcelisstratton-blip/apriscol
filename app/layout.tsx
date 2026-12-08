import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces } from "next/font/google";
import { ProveedorToasts } from "@/components/Toast";
import { RegistrarSW } from "@/components/RegistrarSW";
import { AsistenteChat } from "@/components/AsistenteChat";
import { asistenteConfigurado } from "@/lib/asistente/ia";
import { transcriptorDesdeEntorno } from "@/lib/asistente/transcribir";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"], display: "swap" });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Apriscol", template: "%s · Apriscol" },
  description: "Todo el manejo de tu aprisco —cabras y ovejas— en el bolsillo.",
  applicationName: "Apriscol",
  appleWebApp: { capable: true, title: "Apriscol", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f0e6" },
    { media: "(prefers-color-scheme: dark)", color: "#14120e" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO" className={`${figtree.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full">
        <ProveedorToasts>{children}</ProveedorToasts>
        <RegistrarSW />
        {/* El chat del asistente: visible en toda la app y en las páginas públicas; sin la variable ASISTENTE_WEBHOOK_URL no se ofrece. */}
        <AsistenteChat disponible={asistenteConfigurado()} conAudio={transcriptorDesdeEntorno() !== null} />
      </body>
    </html>
  );
}
