"use client";
// Pedido do trailer para um evento: vira um recado pronto para o chat do Kiosk.
import { useEffect, useState } from "react";

const niceDate = (v: string) => { const [y, m, d] = v.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("en-NZ", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); };

export function TrailerBooking({ events, name, chat, live, cta }: { events: string[]; name: string; chat: string; live: boolean; cta: string }) {
  const [kind, setKind] = useState("");
  const [guests, setGuests] = useState(50);
  const [date, setDate] = useState("");
  const [place, setPlace] = useState("");
  const [min, setMin] = useState<string>();
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  useEffect(() => setMin(new Date().toLocaleDateString("en-CA")), []);
  const text = [`Hi ${name}! I'd like the trailer at my event.`, `Event: ${kind || "not sure yet"}`, `People: about ${guests}`, `Date: ${date ? niceDate(date) : "not set yet"}`, `Place: ${place.trim() || "not set yet"}`, "Are you free, and what would it cost?"].join("\n");
  useEffect(() => setCopied(""), [text]);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied("yes"); if (live) location.href = chat; } catch { setCopied("no"); } };
  return (
    <div className="tk-book">
      <fieldset><legend>What is it for?</legend><div className="tk-kinds">{events.map((x) => <button key={x} type="button" aria-pressed={x === kind} onClick={() => setKind(x === kind ? "" : x)}>{x}</button>)}</div></fieldset>
      <div className="tk-fields">
        <label htmlFor="tk-guests">People: about {guests}<input id="tk-guests" type="range" min={10} max={500} step={10} value={guests} onChange={(e) => setGuests(Number(e.target.value))} /></label>
        <label>Date<input type="date" min={min} value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label>Suburb<input type="text" maxLength={80} value={place} autoComplete="address-level2" onChange={(e) => setPlace(e.target.value)} /></label>
      </div>
      <button type="button" className="tk-btn" onClick={copy}>{copied === "yes" ? "Request copied" : cta}</button>
      {copied === "no" && <textarea readOnly rows={6} value={text} aria-label="Your request" onFocus={(e) => e.currentTarget.select()} />}
      <p role="status">{copied === "yes" ? "Now paste it in the conversation." : copied === "no" ? "Copy the text above and paste it in the conversation." : live ? "This copies your request and opens the chat." : "This copies your request, ready to paste in the conversation."}</p>
    </div>
  );
}
