"use client";
// Conta da mesa, só na página de preços: quantas pessoas em cada cardápio e o total.
import { useState } from "react";
import { formatPrice } from "@/lib/format";
import { Stepper } from "./TablePlan";

export function TableTotal({ fares, book }: { fares: { label: string; cents: number }[]; book: string }) {
  const [n, setN] = useState<number[]>(() => fares.map((_, i) => (i === 0 ? 2 : 0)));
  const total = fares.reduce((sum, f, i) => sum + f.cents * n[i], 0);
  return (
    <section className="mu-total">
      <div>
        <h2>What will our table cost?</h2>
        {fares.map((f, i) => <Stepper key={f.label} label={f.label} note={`${formatPrice(f.cents)} each`} value={n[i]} onChange={(v) => setN(n.map((x, k) => (k === i ? v : x)))} />)}
      </div>
      <p aria-live="polite"><b>{formatPrice(total)}</b> for the churrasco. Drinks and desserts are extra.<a href={book} className="mu-btn">Book a table</a></p>
    </section>
  );
}
