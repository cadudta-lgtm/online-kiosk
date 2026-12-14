"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/client";
import { clearSearches, readSearches } from "@/lib/recentSearches";

/** Buscas recentes: ficam só neste navegador (localStorage), nada vai para o servidor. */
export function RecentSearches() {
  const { t } = useI18n();
  const [list, setList] = useState<string[] | null>(null);
  useEffect(() => setList(readSearches()), []);
  if (list === null) return null;
  return (
    <>
      {list.length === 0 ? <p className="muted">{t("buyer.searches.empty")}</p> : (
        <div className="chips">
          {list.map((q) => <Link key={q} href={`/search?q=${encodeURIComponent(q)}`} className="chip">{q}</Link>)}
        </div>
      )}
      <small className="muted">{t("buyer.searches.private")}</small>
      {list.length > 0 && <button type="button" className="buyer-clear" onClick={() => { clearSearches(); setList([]); }}>{t("buyer.searches.clear")}</button>}
    </>
  );
}
