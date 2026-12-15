import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { scanMessage } from "@/lib/chatSafety";

type Ctx = { params: Promise<{ id: string }> };

async function loadConversation(id: string, userId: string) {
  const conv = await db.conversation.findUnique({ where: { id } });
  if (!conv || (conv.buyerId !== userId && conv.sellerId !== userId)) return null;
  return conv;
}

// Lista mensagens (o chat chama a cada poucos segundos; ?after=<ISO> traz só as novas).
export async function GET(req: Request, { params }: Ctx) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const conv = await loadConversation(id, userId);
  if (!conv) return NextResponse.json({ error: "not found" }, { status: 404 });
  const after = new URL(req.url).searchParams.get("after");
  const messages = await db.message.findMany({
    where: { conversationId: id, ...(after ? { createdAt: { gt: new Date(after) } } : {}) },
    orderBy: { createdAt: "asc" },
    take: 200,
  });
  await db.message.updateMany({
    where: { conversationId: id, senderId: { not: userId }, readAt: null },
    data: { readAt: new Date() },
  });
  return NextResponse.json({ messages });
}

export async function POST(req: Request, { params }: Ctx) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const conv = await loadConversation(id, userId);
  if (!conv) return NextResponse.json({ error: "not found" }, { status: 404 });
  const body = z.object({ body: z.string().trim().min(1).max(2000) }).safeParse(await req.json());
  if (!body.success) return NextResponse.json({ error: "invalid message" }, { status: 400 });
  // Não deixa mandar mensagem para uma conta bloqueada pela segurança.
  const otherId = conv.buyerId === userId ? conv.sellerId : conv.buyerId;
  const other = await db.user.findUnique({ where: { id: otherId }, select: { blockedAt: true } });
  if (other?.blockedAt) return NextResponse.json({ error: "blocked" }, { status: 403 });
  // Sinais de golpe: marca a mensagem (quem recebe vê um aviso) e cria um alerta para o admin.
  const flags = scanMessage(body.data.body);
  const [message] = await db.$transaction([
    db.message.create({ data: { conversationId: id, senderId: userId, body: body.data.body, flags } }),
    db.conversation.update({ where: { id }, data: { updatedAt: new Date() } }),
  ]);
  if (flags.length) {
    await db.safetyAlert.create({ data: { messageId: message.id, conversationId: id, senderId: userId, flags } });
  }
  return NextResponse.json({ message }, { status: 201 });
}
