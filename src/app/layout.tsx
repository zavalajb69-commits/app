import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { getUser } from "@/lib/auth";
import { logout } from "./actions";
import { APP_NAME } from "@/lib/util";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: `${APP_NAME} · Envía dinero a México`, template: `%s · ${APP_NAME}` },
  description: "Envía dólares a México con depósito bancario o retiro en efectivo. Más pesos, menos comisiones.",
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#047857",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getUser();
  return (
    <html lang="es-MX">
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-dvh antialiased`}>
        <header className="no-print sticky top-0 z-10 border-b border-stone-200 bg-white/90 backdrop-blur dark:border-stone-800 dark:bg-stone-950/90">
          <nav aria-label="Principal" className="mx-auto flex max-w-5xl items-center gap-1 px-4 py-3 sm:gap-2">
            <Link href="/" aria-label={`${APP_NAME}, inicio`} className="mr-auto flex items-center gap-2 whitespace-nowrap text-lg font-bold">
              <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-emerald-700 text-white">
                $
              </span>
              <span className="hidden sm:inline">{APP_NAME}</span>
            </Link>
            {user ? (
              <>
                <Link href="/envios" className="whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium hover:bg-stone-100 sm:px-3 dark:hover:bg-stone-800">
                  Mis envíos
                </Link>
                {user.is_admin && (
                  <Link href="/admin" className="whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium hover:bg-stone-100 sm:px-3 dark:hover:bg-stone-800">
                    Admin
                  </Link>
                )}
                <form action={logout}>
                  <button className="whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium hover:bg-stone-100 sm:px-3 dark:hover:bg-stone-800">Salir</button>
                </form>
              </>
            ) : (
              <Link href="/entrar" className="whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium hover:bg-stone-100 sm:px-3 dark:hover:bg-stone-800">
                Entrar
              </Link>
            )}
            <Link href="/enviar" className="btn min-h-10 px-4 text-sm">
              Enviar
            </Link>
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6 sm:py-10">{children}</main>
        <footer className="no-print mx-auto max-w-5xl px-4 pb-10 text-xs muted">
          Prototipo de demostración: no se mueve dinero real. Las tarifas de otras empresas son estimaciones de
          referencia.
        </footer>
      </body>
    </html>
  );
}
