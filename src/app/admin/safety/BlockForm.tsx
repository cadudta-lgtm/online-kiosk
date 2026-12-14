import { blockUser } from "@/lib/safetyActions";

/** Formulário curto para bloquear alguém (motivo obrigatório, fica registrado). */
export function BlockForm({ userId, name, back = "/admin/safety" }: { userId: string; name: string; back?: string }) {
  return (
    <form action={blockUser.bind(null, userId)} className="sf-block">
      <input type="hidden" name="back" value={back} />
      <input name="reason" required placeholder="Reason (kept on record)" aria-label={`Reason for blocking ${name}`} />
      <button className="btn-dark">Block {name}</button>
    </form>
  );
}
