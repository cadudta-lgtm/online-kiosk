"use client";

import { startTransition, useActionState } from "react";
import type { FormState } from "@/lib/actions";

/** Formulário que chama uma server action e mostra erro/sucesso. */
export function ActionForm({
  action, children, submit, className = "box form", pendingLabel = "Please wait…",
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submit: string;
  className?: string;
  pendingLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form
      action={formAction} // funciona mesmo antes do JavaScript carregar
      className={className}
      // Envio manual para o React não limpar os campos quando a ação devolve um erro.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
    >
      {children}
      {state?.error && <p className="error" role="alert">{state.error}</p>}
      {state?.ok && <p className="ok" role="status">{state.ok}</p>}
      <button className="btn-accent" disabled={pending}>{pending ? pendingLabel : submit}</button>
    </form>
  );
}
