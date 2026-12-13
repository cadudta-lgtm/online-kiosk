import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function InboxPage() {
  const me = await currentUserId();
  if (!me) redirect("/entrar?next=/mensagens");
  const convs = await db.conversation.findMany({
    where: { OR: [{ buyerId: me }, { sellerId: me }] },
    include: { ad: true, buyer: true, seller: true, messages: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <div className="narrow">
      <h1>Mensagens</h1>
      {convs.length === 0 && <p className="muted">Você ainda não tem conversas.</p>}
      <ul className="inbox">
        {convs.map((c) => {
          const other = c.buyerId === me ? c.seller : c.buyer;
          const role = c.buyerId === me ? "vendedor" : "comprador";
          return (
            <li key={c.id}>
              <Link href={`/mensagens/${c.id}`} className="box">
                <strong>{other.name} <small className="muted">({role})</small></strong>
                <span>{c.ad.title}</span>
                <small className="muted">{c.messages[0]?.body ?? "Nenhuma mensagem ainda"}</small>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
