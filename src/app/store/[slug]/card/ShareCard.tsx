"use client";

import { useState } from "react";

/** Compartilhar o cartão (menu do celular) ou copiar o link; e imprimir / salvar em PDF. */
export function ShareCard({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="bizcard-actions">
      <button
        type="button"
        className="btn-accent"
        onClick={async () => {
          if (navigator.share) {
            try { await navigator.share({ title, url }); return; } catch { /* cancelado: cai no copiar */ }
          }
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        }}
      >
        {copied ? "Link copied!" : "Share my card"}
      </button>
      <button type="button" className="btn-line" onClick={() => window.print()}>Print or save as PDF</button>
    </div>
  );
}
