"use client";

import { useActionState, useState } from "react";
import { createInvite, type InviteState } from "@/lib/storeDraftActions";

/** Gera o link do convite e mostra o e-mail pronto para copiar. O link aparece só agora (no banco fica só o hash). */
export function InvitePanel({ id, hasLink, canInvite }: { id: string; hasLink: boolean; canInvite: boolean }) {
  const [state, action, pending] = useActionState<InviteState, FormData>((s) => createInvite(id, s), undefined);
  const [copied, setCopied] = useState("");
  const copy = async (what: string, text: string) => {
    await navigator.clipboard.writeText(text).catch(() => {});
    setCopied(what);
    setTimeout(() => setCopied(""), 2000);
  };
  return (
    <div className="stack">
      <form action={action}>
        <button className="btn-accent" disabled={pending || !canInvite}>
          {pending ? "Creating…" : hasLink ? "Create a new link (the old one stops working)" : "Create invite link"}
        </button>
      </form>
      {!canInvite && <p className="muted small">Record their written yes first (step 2).</p>}
      {state?.error && <p className="error" role="alert">{state.error}</p>}
      {state?.link && (
        <div className="box form invite-ready">
          <p className="ok" role="status">Link created. Copy it now: for security we only show it once. If you lose it, just create a new one.</p>
          <label>Private link
            <span className="row"><input readOnly value={state.link} onFocus={(e) => e.currentTarget.select()} /><button type="button" className="btn-dark" onClick={() => copy("link", state.link!)}>{copied === "link" ? "Copied ✓" : "Copy"}</button></span>
          </label>
          <label>To<input readOnly value={state.to} /></label>
          <label>Subject<input readOnly value={state.subject} /></label>
          <label>Email (send it from your own email)<textarea readOnly rows={16} value={state.body} /></label>
          <span className="row">
            <button type="button" className="btn-dark" onClick={() => copy("body", state.body!)}>{copied === "body" ? "Copied ✓" : "Copy email"}</button>
            <a className="btn-accent" href={`mailto:${state.to}?subject=${encodeURIComponent(state.subject!)}&body=${encodeURIComponent(state.body!)}`}>Open in my email app</a>
          </span>
        </div>
      )}
    </div>
  );
}
