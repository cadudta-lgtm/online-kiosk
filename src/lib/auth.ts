import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import type { Provider } from "next-auth/providers";
import { cookies } from "next/headers";
import { cache } from "react";
import { db } from "./db";

// Login oficial: Google. Configure AUTH_GOOGLE_ID e AUTH_GOOGLE_SECRET no .env.
// Para testes locais sem Google, DEV_LOGIN=true libera um login só com e-mail (nunca use em produção).
export const devLoginEnabled = process.env.DEV_LOGIN === "true" && process.env.NODE_ENV !== "production";

const providers: Provider[] = [Google];
if (devLoginEnabled) {
  providers.push(
    Credentials({
      id: "dev",
      credentials: { email: {} },
      async authorize(raw) {
        const email = String(raw?.email ?? "").toLowerCase();
        if (!email.includes("@")) return null;
        return { email, name: email.split("@")[0] };
      },
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers,
  callbacks: {
    // Conta bloqueada pelo admin (segurança do chat) não consegue entrar.
    async signIn({ user }) {
      if (!user?.email) return true;
      const u = await db.user.findUnique({ where: { email: user.email.toLowerCase() }, select: { blockedAt: true } });
      return u?.blockedAt ? "/login?blocked=1" : true;
    },
    async jwt({ token, user, profile, account }) {
      // Primeiro login: cria ou atualiza o usuário no banco e guarda o id dele no token.
      if (user?.email) {
        const email = user.email.toLowerCase();
        const exists = await db.user.findUnique({ where: { email }, select: { id: true } });
        // Conta nova vinda de um link de convite (/r/CODIGO): guarda quem convidou.
        let referredById: string | undefined;
        if (!exists) {
          try {
            const ref = (await cookies()).get("kiosk_ref")?.value;
            if (ref) referredById = (await db.user.findUnique({ where: { referralCode: ref }, select: { id: true } }))?.id;
          } catch { /* fora de uma requisição: ignora */ }
        }
        const dbUser = await db.user.upsert({
          where: { email },
          update: { image: user.image ?? undefined },
          create: { email, name: user.name ?? profile?.name ?? email.split("@")[0], image: user.image, referredById },
        });
        token.sub = dbUser.id;
        // O Google diz se o e-mail foi confirmado. Lojas prontas (StoreDraft) só passam para e-mails confirmados.
        token.emailConfirmed = account?.provider === "google" ? profile?.email_verified === true : account?.provider === "dev" && devLoginEnabled;
      }
      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      session.user.emailConfirmed = token.emailConfirmed === true;
      return session;
    },
  },
});

/** Retorna o id do usuário logado ou null. Conta bloqueada conta como deslogada (vale para sessões já abertas). */
export const currentUserId = cache(async () => {
  const s = await auth();
  const id = s?.user?.id;
  if (!id) return null;
  const u = await db.user.findUnique({ where: { id }, select: { blockedAt: true } });
  return u && !u.blockedAt ? id : null;
});

/** E-mails com acesso à moderação de vendedores (separados por vírgula em ADMIN_EMAILS). */
export async function isAdmin() {
  const s = await auth();
  const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  return !!s?.user?.email && admins.includes(s.user.email.toLowerCase());
}
