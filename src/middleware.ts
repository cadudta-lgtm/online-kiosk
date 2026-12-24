import { NextResponse, type NextRequest } from "next/server";

/** Prévia do cliente: avisa o layout para tirar menus e rodapé (ou, em /kiosk, só as estatísticas), e mantém o link (que contém o token) fora do Google e de outros sites. */
export function middleware(req: NextRequest) {
  const headers = new Headers(req.headers);
  headers.set("x-kiosk-preview", /^\/preview\/[^/]+\/kiosk(\/|$)/.test(req.nextUrl.pathname) ? "kiosk" : "1");
  const res = NextResponse.next({ request: { headers } });
  res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.headers.set("Referrer-Policy", "no-referrer");
  return res;
}

export const config = { matcher: "/preview/:path*" };
