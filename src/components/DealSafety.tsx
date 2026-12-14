import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { getI18n } from "@/lib/i18n/server";

/** Aviso "Antes de fechar o negócio": o Kiosk só intermedeia + boas práticas para comprador e vendedor. */
export async function DealSafety({ open = false }: { open?: boolean }) {
  const { t } = await getI18n();
  return (
    <details className="deal-safety" open={open}>
      <summary><ShieldCheck size={18} aria-hidden="true" /> {t("safe.title")}</summary>
      <p>{t("safe.notParty")}</p>
      <div className="deal-safety-cols">
        <div>
          <b>{t("safe.buyer")}</b>
          <ul><li>{t("safe.buyer1")}</li><li>{t("safe.buyer2")}</li><li>{t("safe.buyer3")}</li></ul>
        </div>
        <div>
          <b>{t("safe.seller")}</b>
          <ul><li>{t("safe.seller1")}</li><li>{t("safe.seller2")}</li><li>{t("safe.seller3")}</li></ul>
        </div>
      </div>
      <p>{t("safe.both")}</p>
      <Link href="/safety">{t("safe.more")}</Link>
    </details>
  );
}
