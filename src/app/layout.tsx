import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import EmbedBridge from "@/components/EmbedBridge";
import { getUser } from "@/lib/auth";
import { isEmbed } from "@/lib/embed";
import { getBrandColor } from "@/lib/store";
import { logout } from "./actions";
import { APP_NAME } from "@/lib/util";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: `${APP_NAME} · Florería 24 horas`, template: `%s · ${APP_NAME}` },
  description: "Florería abierta 24 horas. Pide flores de último momento y llegan hoy mismo, incluso de noche.",
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#e11d48",
  width: "device-width",
  initialScale: 1,
};

const navLink =
  "whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium hover:bg-stone-100 sm:px-3 dark:hover:bg-stone-800";

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [embed, brand] = await Promise.all([isEmbed(), getBrandColor()]);
  const brandStyle = { "--brand": brand } as React.CSSProperties;

  // Dentro de la web de la florería: sin encabezado ni pie propios, fondo transparente y siempre en modo claro.
  if (embed) {
    return (
      <html lang="es-MX" className="light" style={brandStyle}>
        <body className={`${geistSans.variable} ${geistMono.variable} bg-transparent antialiased`}>
          <main className="mx-auto max-w-5xl px-1 py-2">{children}</main>
          <EmbedBridge />
        </body>
      </html>
    );
  }

  const user = await getUser();
  return (
    <html lang="es-MX" style={brandStyle}>
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-dvh antialiased`}>
        <header className="no-print sticky top-0 z-10 border-b border-stone-200 bg-white/90 backdrop-blur dark:border-stone-800 dark:bg-stone-950/90">
          <nav aria-label="Principal" className="mx-auto flex max-w-5xl items-center gap-1 px-4 py-3 sm:gap-2">
            <Link href="/" aria-label={`${APP_NAME}, inicio`} className="mr-auto flex items-center gap-2 whitespace-nowrap text-lg font-bold">
              <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-brand-600 text-lg">
                🌸
              </span>
              <span className="hidden sm:inline">{APP_NAME}</span>
            </Link>
            <Link href="/rastrear" className={navLink}>
              Rastrear
            </Link>
            {user?.is_admin && (
              <Link href="/admin" className={navLink}>
                Pedidos
              </Link>
            )}
            {user && (
              <form action={logout}>
                <button className={navLink}>Salir</button>
              </form>
            )}
            <Link href="/#catalogo" className="btn min-h-10 whitespace-nowrap px-4 text-sm">
              Pedir<span className="hidden sm:inline"> flores</span>
            </Link>
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6 sm:py-10">{children}</main>
        <footer className="no-print mx-auto max-w-5xl space-y-1 px-4 pb-10 text-xs muted">
          <p>Abierto las 24 horas, los 365 días. Prototipo de demostración: los pagos son simulados.</p>
          <p>
            <Link href="/entrar" className="underline">
              Acceso para la florería
            </Link>
          </p>
        </footer>
      </body>
    </html>
  );
}
