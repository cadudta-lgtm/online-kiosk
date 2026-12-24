// Dados de exemplo: categorias, um prestador verificado com loja, um comprador,
// anúncios de exemplo e um negócio confirmado com avaliação.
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
    where: { email: "seller@example.com" },
    update: {},
    create: { name: "Aroha Walker", email: "seller@example.com", city: "Auckland" },
  });
  const buyer = await db.user.upsert({
    where: { email: "buyer@example.com" },
    update: {},
    create: { name: "Ben Taylor", email: "buyer@example.com", city: "Auckland" },
  });
  await db.sellerVerification.upsert({
    where: { userId: seller.id },
    update: {},
    create: {
      userId: seller.id, fullName: "Aroha Walker", idType: "DRIVER_LICENCE", document: "AB123456", phone: "+64210000000",
      birthDate: new Date("1990-05-10"), address: "12 Example Street, Ponsonby, Auckland 1011",
      docFrontUrl: "https://example.com/doc-front.jpg", docBackUrl: "https://example.com/doc-back.jpg",
      selfieUrl: "https://example.com/selfie.jpg", status: "APPROVED", reviewedAt: new Date(),
    },
  });
  await db.store.upsert({
    where: { userId: seller.id },
    update: {},
    create: {
      userId: seller.id, slug: "studio-lumen", name: "Studio Lumen Photography", segment: "services", color: "#6B3FA0",
      description: "Event, portrait and product photography. Ask for a quote in chat.",
      website: "https://example.com", instagram: "https://instagram.com/", whatsapp: "https://wa.me/64210000000",
      couponCode: "LUMEN10", couponText: "10% off any shoot booked this month",
    },
  });

  if ((await db.ad.count()) === 0) {
    const service = await db.ad.create({
      data: {
        kind: "SERVICE", title: "Portrait or couple photo shoot", priceCents: 65000, condition: "NEW",
        description: "90-minute shoot in studio or outdoors, with 40 edited photos delivered within 7 days.",
        city: "Auckland", images: photos("ensaio"), sellerId: seller.id, categoryId: await cat("services"),
      },
    });
    const hour = 36e5;
    await db.ad.create({
      data: {
        boostedUntil: new Date(Date.now() + 7 * 24 * hour), dealPriceCents: 119000, dealEndsAt: new Date(Date.now() + 47 * hour),
        kind: "PRODUCT", title: "Smartphone 128 GB, like new, boxed", priceCents: 145000,
        description: "One year old, always kept in a case with a screen protector. Comes with box, cable and receipt.",
        city: "Auckland", images: photos("phone"), sellerId: seller.id, categoryId: await cat("electronics"),
      },
    });

    // Mais anúncios de exemplo (alguns impulsionados e com oferta relâmpago) para a vitrine.
    const extras: [string, number, string, string, number?, boolean?][] = [
      ["Road bike, 54 cm, recently serviced", 89000, "sports", "Wellington", 69000, true],
      ["Three-seater linen sofa, oatmeal", 120000, "home", "Christchurch", undefined, true],
      ["Console bundle with two controllers", 52000, "gaming", "Hamilton", 42000],
      ["Wool coat, size 10, barely worn", 18000, "women", "Dunedin", 12500],
      ["Kids' balance bike", 6000, "kids", "Tauranga"],
      ["Handmade ceramic mug set (4)", 9000, "handmade", "Nelson", undefined, true],
    ];
    for (const [title, priceCents, slug, city, deal, boost] of extras) {
      await db.ad.create({
        data: {
          kind: "PRODUCT", title, priceCents, city, images: photos(slug + title.length), sellerId: seller.id, categoryId: await cat(slug),
          description: `${title}. Well looked after, pick up in ${city} or chat about courier options.`,
          ...(deal ? { dealPriceCents: deal, dealEndsAt: new Date(Date.now() + (12 + title.length) * hour) } : {}),
          ...(boost ? { boostedUntil: new Date(Date.now() + 5 * 24 * hour) } : {}),
        },
      });
    }

    // Conversa + recibo confirmado + avaliação 5 estrelas (para o ranking da página inicial).
    const conv = await db.conversation.create({ data: { adId: service.id, buyerId: buyer.id, sellerId: seller.id } });
    const texts: [string, string][] = [
      [buyer.id, "Hi! Are you free on Saturday?"],
      [seller.id, "I can do 10am. It's NZ$650."],
      [buyer.id, "Deal, please book me in."],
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
      data: { dealId: deal.id, adId: service.id, authorId: buyer.id, targetId: seller.id, rating: 5, title: "Beautiful photos, delivered early", comment: "Aroha made us feel relaxed and the photos arrived two days early. Highly recommend!" },
    });
  }
}

main().finally(() => db.$disconnect());
