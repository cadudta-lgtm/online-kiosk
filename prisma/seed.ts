// Dados de exemplo: categorias, um prestador verificado com loja, um comprador,
// anúncios com 6 fotos e um negócio confirmado com avaliação.
import { PrismaClient } from "@prisma/client";
import { CATEGORIES } from "../src/lib/categories";
import { evidenceHash, newDealCode } from "../src/lib/deals";

const db = new PrismaClient();
const photos = (seed: string) => Array.from({ length: 6 }, (_, i) => `https://picsum.photos/seed/${seed}${i}/800/600`);

async function main() {
  for (const { name, slug } of CATEGORIES) {
    await db.category.upsert({ where: { slug }, update: { name }, create: { name, slug } });
  }
  const cat = async (slug: string) => (await db.category.findUniqueOrThrow({ where: { slug } })).id;

  const seller = await db.user.upsert({
    where: { email: "vendedor@exemplo.com" },
    update: {},
    create: { name: "Ana Souza", email: "vendedor@exemplo.com", city: "São Paulo, SP" },
  });
  const buyer = await db.user.upsert({
    where: { email: "comprador@exemplo.com" },
    update: {},
    create: { name: "Bruno Lima", email: "comprador@exemplo.com", city: "São Paulo, SP" },
  });
  await db.sellerVerification.upsert({
    where: { userId: seller.id },
    update: {},
    create: {
      userId: seller.id, fullName: "Ana Souza", idType: "DRIVER_LICENCE", document: "AB123456", phone: "+64210000000",
      birthDate: new Date("1990-05-10"), address: "Endereço de exemplo, São Paulo, SP",
      docFrontUrl: "https://example.com/doc-frente.jpg", docBackUrl: "https://example.com/doc-verso.jpg",
      selfieUrl: "https://example.com/selfie.jpg", status: "APPROVED", reviewedAt: new Date(),
    },
  });
  await db.store.upsert({
    where: { userId: seller.id },
    update: {},
    create: {
      userId: seller.id, slug: "studio-lumen", name: "Studio Lumen Fotografia", segment: "services", color: "#6B3FA0",
      description: "Fotografia de eventos, ensaios e produtos. Orçamento pelo chat.",
      website: "https://example.com", instagram: "https://instagram.com/", whatsapp: "https://wa.me/5511900000000",
    },
  });

  if ((await db.ad.count()) === 0) {
    const service = await db.ad.create({
      data: {
        kind: "SERVICE", title: "Ensaio fotográfico individual ou casal", priceCents: 65000, condition: "NEW",
        description: "Ensaio de 1h30 em estúdio ou ao ar livre, com 40 fotos editadas entregues em até 7 dias.",
        city: "São Paulo, SP", images: photos("ensaio"), sellerId: seller.id, categoryId: await cat("services"),
      },
    });
    await db.ad.create({
      data: {
        kind: "PRODUCT", title: "Smartphone 128 GB, seminovo, com caixa", priceCents: 145000,
        description: "Aparelho com 1 ano de uso, sempre com capa e película. Acompanha caixa, cabo e nota fiscal.",
        city: "São Paulo, SP", images: photos("phone"), sellerId: seller.id, categoryId: await cat("electronics"),
      },
    });

    // Conversa + recibo confirmado + avaliação 5 estrelas (para o ranking da página inicial).
    const conv = await db.conversation.create({ data: { adId: service.id, buyerId: buyer.id, sellerId: seller.id } });
    const texts: [string, string][] = [
      [buyer.id, "Oi! Tem data livre no sábado?"],
      [seller.id, "Tenho às 10h. Fica R$ 650."],
      [buyer.id, "Fechado, pode reservar."],
    ];
    for (const [senderId, body] of texts) await db.message.create({ data: { conversationId: conv.id, senderId, body } });
    const msgs = await db.message.findMany({ where: { conversationId: conv.id }, orderBy: { createdAt: "asc" } });
    const deal = await db.deal.create({
      data: {
        code: newDealCode(), conversationId: conv.id, adId: service.id, buyerId: buyer.id, sellerId: seller.id,
        amountCents: 65000, messageCount: msgs.length, evidenceHash: evidenceHash(msgs),
        buyerConfirmedAt: new Date(), sellerConfirmedAt: new Date(),
      },
    });
    await db.review.create({
      data: { dealId: deal.id, adId: service.id, authorId: buyer.id, targetId: seller.id, rating: 5, comment: "Fotos lindas e entrega antes do prazo!" },
    });
  }
}

main().finally(() => db.$disconnect());
