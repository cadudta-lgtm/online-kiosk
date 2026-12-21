"use client";

import { useState } from "react";

export function CopyLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {} // sem permissão para copiar: o campo continua selecionável
  };
  return (
    <span className="row invite-ready copy-link">
      <input readOnly value={link} aria-label="Client preview link" onFocus={(e) => e.currentTarget.select()} />
      <button type="button" className="btn-dark" onClick={copy}>{copied ? "Copied ✓" : "Copy"}</button>
      <a className="btn-accent" href={link} target="_blank" rel="noopener noreferrer">Open</a>
    </span>
  );
}
