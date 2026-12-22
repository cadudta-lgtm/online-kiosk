import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { cloudflare } from "./cloudflare";

const g = globalThis as unknown as { prisma?: PrismaClient };

// Na Cloudflare uma conexão não pode ser reaproveitada por outro pedido: cada pedido tem o seu cliente,
// e o Hyperdrive mantém as conexões reais com o banco. O limite é de 6 conexões abertas por pedido.
const perRequest = new WeakMap<object, PrismaClient>();

function client(): PrismaClient {
  const cf = cloudflare();
  if (!cf) return (g.prisma ??= new PrismaClient());
  let c = perRequest.get(cf.ctx);
  if (!c) {
    c = new PrismaClient({
      adapter: new PrismaPg({ connectionString: cf.env.HYPERDRIVE.connectionString, max: 4 }, { schema: cf.env.DB_SCHEMA || "public" }),
    });
    perRequest.set(cf.ctx, c);
  }
  return c;
}

export const db = new Proxy({} as PrismaClient, {
  get(_, prop) {
    const c = client();
    const value = Reflect.get(c, prop, c);
    return typeof value === "function" ? value.bind(c) : value;
  },
});
