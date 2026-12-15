// Roda antes do "prisma db push" em cada publicação.
// Cria colunas únicas novas de forma segura (todas vazias), para o db push não parar
// pedindo --accept-data-loss. Seguro rodar várias vezes; não apaga nada.
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const [{ exists }] = await db.$queryRaw<{ exists: boolean }[]>`SELECT to_regclass('public."User"') IS NOT NULL AS "exists"`;
  if (!exists) return; // banco novo: o db push cria tudo
  await db.$executeRawUnsafe(`ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "referralCode" TEXT`);
  await db.$executeRawUnsafe(`CREATE UNIQUE INDEX IF NOT EXISTS "User_referralCode_key" ON "User"("referralCode")`);
  console.log("Pré-migração ok");
}

main().finally(() => db.$disconnect());
