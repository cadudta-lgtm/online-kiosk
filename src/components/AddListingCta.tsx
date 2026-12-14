import Link from "next/link";
import { Plus, Clock, ShieldAlert } from "lucide-react";

// Caixa para o dono da loja: botão "Add a listing" quando aprovado; senão, o status da verificação.
export function AddListingCta({ status, count }: { status?: "PENDING" | "APPROVED" | "REJECTED" | null; count?: number }) {
  if (status === "APPROVED") {
    return (
      <div className="box add-listing">
        <div>
          <strong>Your listings{typeof count === "number" ? ` (${count})` : ""}</strong>
          <small className="muted">Add products or services to your store. Listing is free.</small>
        </div>
        <Link href="/sell" className="btn-sell add-listing-btn"><Plus size={18} aria-hidden="true" /> Add a listing</Link>
      </div>
    );
  }
  const pending = status === "PENDING";
  return (
    <div className="box add-listing add-listing-wait">
      {pending ? <Clock size={22} aria-hidden="true" /> : <ShieldAlert size={22} aria-hidden="true" />}
      <div>
        <strong>{pending ? "Identity check under review" : status === "REJECTED" ? "Identity check not approved" : "Verify your identity to start listing"}</strong>
        <small className="muted">
          {pending
            ? "You can add listings as soon as our team approves your check. This usually takes less than a day."
            : status === "REJECTED"
              ? "Please review your details and send the check again."
              : "Every seller completes a quick identity check before listing."}
        </small>
      </div>
      {!pending && <Link href="/seller/verify" className="btn-sell add-listing-btn">{status === "REJECTED" ? "Try again" : "Start the check"}</Link>}
    </div>
  );
}
