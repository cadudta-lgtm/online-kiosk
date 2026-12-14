import { NextResponse } from "next/server";

// Link de convite: guarda o código de quem convidou por 30 dias e leva para a página de cadastro.
export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const res = NextResponse.redirect(new URL("/login?welcome=1", req.url));
  if (/^[A-Z0-9]{6}$/.test(code.toUpperCase())) {
    res.cookies.set("kiosk_ref", code.toUpperCase(), { maxAge: 30 * 86400, httpOnly: true, sameSite: "lax", path: "/" });
  }
  return res;
}
