import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function InboxPage() {
  const me = await currentUserId();
  if (!me) redirect("/login?next=/messages");
  const convs = await db.conversation.findMany({
    where: { OR: [{ buyerId: me }, { sellerId: me }] },
    include: { ad: true, buyer: true, seller: true, messages: { orderBy: { createdAt: "desc" }, take: 1 }, _count: { select: { messages: { where: { readAt: null, senderId: { not: me } } } } } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <div className="narrow">
      <h1>Messages</h1>
      {convs.length === 0 && <p className="muted">You don't have any conversations yet.</p>}
      <ul className="inbox">
        {convs.map((c) => {
          const other = c.buyerId === me ? c.seller : c.buyer;
          const role = c.buyerId === me ? "seller" : "buyer";
          return (
            <li key={c.id}>
              <Link href={`/messages/${c.id}`} className="box">
                <strong>{other.name} <small className="muted">({role})</small>{c._count.messages > 0 && <span className="count count-inline">{c._count.messages} new</span>}</strong>
                <span>{c.ad.title}</span>
                <small className="muted">{c.messages[0]?.body ?? "No messages yet"}</small>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
