"use client";

import { useState } from "react";

/** Mostra a placa no estilo da placa NZ e copia com um toque (para colar nos sites oficiais). */
export function CopyPlate({ plate }: { plate: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="nzplate"
      onClick={() => navigator.clipboard?.writeText(plate).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); })}
      aria-label={`Number plate ${plate}. Tap to copy`}
    >
      <span>{plate}</span>
      <small>{copied ? "Copied ✓" : "Tap to copy"}</small>
    </button>
  );
}
