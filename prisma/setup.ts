// Roda em toda publicação (npm run build): garante as categorias no banco.
// É seguro rodar várias vezes. Não cria dados de exemplo.
import { PrismaClient } from "@prisma/client";
import { CATEGORIES } from "../src/lib/categories";

const db = new PrismaClient();

async function main() {
  for (const { name, slug } of CATEGORIES) {
    await db.category.upsert({ where: { slug }, update: { name }, create: { name, slug } });
  }
  console.log(`Categorias prontas: ${CATEGORIES.length}`);
  // Avaliações antigas: marca quais são de comprador sobre vendedor (forSeller) e quais são do vendedor sobre o comprador.
  const fixed = await db.$executeRawUnsafe(
    `UPDATE "Review" r SET "forSeller" = (r."targetId" = d."sellerId") FROM "Deal" d WHERE d.id = r."dealId" AND r."forSeller" <> (r."targetId" = d."sellerId")`,
  );
  if (fixed) console.log(`Avaliações ajustadas: ${fixed}`);
}

main().finally(() => db.$disconnect());
