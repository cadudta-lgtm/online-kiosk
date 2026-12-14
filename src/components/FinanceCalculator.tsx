"use client";

import { useState } from "react";

const money = (n: number) => n.toLocaleString("en-NZ", { style: "currency", currency: "NZD", maximumFractionDigits: 0 });

/**
 * Simulador simples de financiamento (só estimativa, não é oferta de crédito).
 * Prestação = fórmula de amortização (Price) com juros anuais / 12 ou / 52.
 */
export function FinanceCalculator({ price }: { price: number }) {
  const [p, setP] = useState(String(price));
  const [dep, setDep] = useState(String(Math.round(price * 0.2)));
  const [rate, setRate] = useState("12.9");
  const [years, setYears] = useState("4");
  const [freq, setFreq] = useState<"week" | "month">("week");

  const loan = Math.max(0, (Number(p.replace(/[^\d.]/g, "")) || 0) - (Number(dep.replace(/[^\d.]/g, "")) || 0));
  const per = freq === "week" ? 52 : 12;
  const n = (Number(years) || 1) * per;
  const r = (Number(rate) || 0) / 100 / per;
  const pay = loan === 0 ? 0 : r === 0 ? loan / n : (loan * r) / (1 - Math.pow(1 + r, -n));
  const interest = Math.max(0, pay * n - loan);

  return (
    <div className="fincalc">
      <div className="fincalc-grid">
        <label>Vehicle price<input inputMode="numeric" value={p} onChange={(e) => setP(e.target.value)} /></label>
        <label>Deposit<input inputMode="numeric" value={dep} onChange={(e) => setDep(e.target.value)} /></label>
        <label>Interest rate (% p.a.)<input inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} /></label>
        <label>Term
          <select value={years} onChange={(e) => setYears(e.target.value)}>{[1, 2, 3, 4, 5, 6, 7].map((y) => <option key={y} value={y}>{y} year{y > 1 ? "s" : ""}</option>)}</select>
        </label>
      </div>
      <div className="fincalc-out">
        <div className="fincalc-seg" role="group" aria-label="Repayment frequency">
          <button type="button" className={freq === "week" ? "on" : ""} onClick={() => setFreq("week")}>Weekly</button>
          <button type="button" className={freq === "month" ? "on" : ""} onClick={() => setFreq("month")}>Monthly</button>
        </div>
        <strong aria-live="polite">{money(pay)}<small>/{freq}</small></strong>
        <span className="muted">Borrowing {money(loan)} · total interest about {money(interest)}</span>
      </div>
      <small className="muted">Estimate only, excluding fees. Not an offer of finance. Lenders set rates based on your circumstances (CCCFA responsible lending rules).</small>
    </div>
  );
}
