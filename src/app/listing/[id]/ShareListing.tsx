"use client";
import { useState } from "react";
import { Share2 } from "lucide-react";
import { track } from "@/components/Tracker";

// Compartilhar o anúncio: menu nativo do celular, ou copia o link no computador.
export function ShareListing({ id, title }: { id: string; title: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn-sell"
      onClick={async () => {
        track("share_listing", { ref: id });
        const url = `${window.location.origin}/listing/${id}`;
        if (navigator.share) { try { await navigator.share({ title: `${title} on Kiosk`, url }); return; } catch { /* cancelado */ } }
        await navigator.clipboard?.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }}
    >
      <Share2 size={16} aria-hidden="true" /> {copied ? "Link copied!" : "Share listing"}
    </button>
  );
}
