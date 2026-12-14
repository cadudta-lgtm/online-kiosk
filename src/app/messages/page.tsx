import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function InboxPage() {
  const me = await currentUserId();
  if (!me) redirect("/login?next=/messages");
  const { t } = await getI18n();
  const convs = await db.conversation.findMany({
    where: { OR: [{ buyerId: me }, { sellerId: me }] },
    include: { ad: true, buyer: true, seller: true, messages: { orderBy: { createdAt: "desc" }, take: 1 }, _count: { select: { messages: { where: { readAt: null, senderId: { not: me } } } } } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <div className="narrow">
      <h1>{t("msg.title")}</h1>
      {convs.length === 0 && <p className="muted">{t("msg.empty")}</p>}
      <ul className="inbox">
        {convs.map((c) => {
          const other = c.buyerId === me ? c.seller : c.buyer;
          const role = c.buyerId === me ? t("msg.roleSeller") : t("msg.roleBuyer");
          return (
            <li key={c.id}>
              <Link href={`/messages/${c.id}`} className="box">
                <strong>{other.name} <small className="muted">({role})</small>{c._count.messages > 0 && <span className="count count-inline">{t("msg.new", { n: c._count.messages })}</span>}</strong>
                <span>{c.ad.title}</span>
                <small className="muted">{c.messages[0]?.body ?? t("msg.noneYet")}</small>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
