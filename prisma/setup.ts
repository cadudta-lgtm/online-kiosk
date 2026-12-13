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
}

main().finally(() => db.$disconnect());
