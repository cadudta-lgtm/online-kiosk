import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    // emailConfirmed: o Google confirmou que a pessoa é dona deste e-mail (usado para entregar lojas prontas).
    user: { id: string; emailConfirmed?: boolean } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    emailConfirmed?: boolean;
  }
}
