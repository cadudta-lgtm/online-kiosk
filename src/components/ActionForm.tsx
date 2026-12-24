"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { FormState } from "@/lib/actions";
import { clearDraft, readDraft, saveDraft } from "@/lib/formDraft";
import { useI18n } from "@/lib/i18n/client";

const isNextControlFlow = (e: unknown) => {
  const d = (e as { digest?: unknown })?.digest;
  return typeof d === "string" && (d.startsWith("NEXT_REDIRECT") || d.startsWith("NEXT_NOT_FOUND") || d.startsWith("NEXT_HTTP_ERROR"));
};

/** Formulário que chama uma server action e mostra erro/sucesso. */
export function ActionForm({
  action, children, submit, className = "box form", pendingLabel,
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submit: string;
  className?: string;
  pendingLabel?: string;
}) {
  // Se o site foi publicado de novo enquanto a pessoa preenchia, a ação antiga deixa de existir
  // ("Failed to find Server Action"). Em vez da tela de erro, guarda o que foi digitado,
  // recarrega a página e devolve os campos preenchidos.
  const { t } = useI18n();
  const safeAction = async (s: FormState, fd: FormData): Promise<FormState> => {
    try {
      return await action(s, fd);
    } catch (e) {
      if (isNextControlFlow(e)) throw e;
      console.error(e);
      saveDraft(fd);
      location.reload();
      return { error: t("form.updated") };
    }
  };
  const [state, formAction, pending] = useActionState(safeAction, undefined);
  const ref = useRef<HTMLFormElement>(null);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    const d = readDraft();
    if (!d || !ref.current) return;
    for (const el of Array.from(ref.current.elements) as HTMLInputElement[]) {
      if (!el.name || !(el.name in d) || el.type === "hidden" || el.type === "file") continue;
      const vals = d[el.name];
      if (el.type === "radio" || el.type === "checkbox") el.checked = vals.includes(el.value);
      else el.value = vals[0] ?? "";
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
    clearDraft(); // os campos de foto já leram o rascunho nos seus próprios efeitos
    setRestored(true);
  }, []);

  return (
    <form
      ref={ref}
      action={formAction} // funciona mesmo antes do JavaScript carregar
      className={className}
      // Envio manual para o React não limpar os campos quando a ação devolve um erro.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
    >
      {restored && !state && <p className="ok" role="status">Kiosk was just updated, so we reloaded the page. Your details are still here: please check them and press “{submit}” again.</p>}
      {children}
      {state?.error && <p className="error" role="alert">{state.error}</p>}
      {state?.ok && <p className="ok" role="status">{state.ok}</p>}
      <button className="btn-accent" disabled={pending}>{pending ? (pendingLabel ?? t("form.wait")) : submit}</button>
    </form>
  );
}
