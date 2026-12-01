import { NextResponse, type NextRequest } from "next/server";

// Marca las páginas incrustadas para que el layout no muestre encabezado ni pie propios.
export function middleware(req: NextRequest) {
  const headers = new Headers(req.headers);
  headers.set("x-embed", "1");
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ["/embed", "/embed/:path*"] };
