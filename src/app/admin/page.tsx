import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { LayoutGrid, List } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { loadMetrics, resolvePeriod, type Breakdown, type Metric, type Period } from "@/lib/adminMetrics";
import { formatPrice } from "@/lib/format";
import { AdminNav } from "./AdminNav";
import { DailyBars, Sparkline } from "./charts";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin dashboard – Kiosk", robots: { index: false } };

type SP = Promise<{ range?: string; from?: string; to?: string; view?: string }>;

const RANGES = [
  { key: "today", label: "Today" },
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "90d", label: "90 days" },
] as const;

function fmt(v: number, f: Metric["format"] = "int") {
  if (f === "money") return formatPrice(v);
  if (f === "rating") return v ? `${v.toFixed(1)} ★` : "–";
  if (f === "pct") return `${v}%`;
  return v.toLocaleString("en-NZ");
}

/** Variação contra o período anterior, com seta e texto (não depende só da cor). */
function Delta({ m }: { m: Metric }) {
  if (m.prev === undefined) return <span className="adm-delta flat">{m.hint === "Right now" ? "Right now" : "–"}</span>;
  const diff = m.value - m.prev;
  if (!diff) return <span className="adm-delta flat">No change</span>;
  const up = diff > 0;
  const good = m.goodWhenDown ? !up : up;
  const rel = m.prev ? `${Math.round((Math.abs(diff) / m.prev) * 100)}%` : "new";
  const abs = m.format === "pct" ? `${Math.abs(diff)} pts` : m.format === "rating" ? Math.abs(diff).toFixed(1) : m.format === "money" ? formatPrice(Math.abs(diff)) : Math.abs(diff).toLocaleString("en-NZ");
  return (
    <span className={`adm-delta ${good ? "good" : "bad"}`} title={`Previous period: ${fmt(m.prev, m.format)}`}>
      {up ? "▲" : "▼"} {m.format === "pct" || m.format === "rating" ? abs : rel === "new" ? `+${abs}` : rel}
    </span>
  );
}

function MetricCard({ m, p }: { m: Metric; p: Period }) {
  const body = (
    <>
      <span className="adm-label">{m.label}</span>
      <strong className="adm-value">{fmt(m.value, m.format)}</strong>
      <div className="adm-meta"><Delta m={m} />{m.prev !== undefined && <span className="muted">vs {fmt(m.prev, m.format)}</span>}</div>
      {m.series && <Sparkline values={m.series} days={p.days} label={m.label} />}
      {m.hint && m.hint !== "Right now" && <small className="muted adm-hint">{m.hint}</small>}
    </>
  );
  return m.href ? <Link href={m.href} className="adm-card adm-card-link">{body}</Link> : <div className="adm-card">{body}</div>;
}

function BarList({ b, view }: { b: Breakdown; view: string }) {
  const max = Math.max(1, ...b.bars.map((x) => x.value));
  const empty = <p className="muted adm-empty">No data in this period yet.</p>;
  if (view === "list") {
    return (
      <section className="adm-panel">
        <h3>{b.title}</h3>
        {b.hint && <small className="muted">{b.hint}</small>}
        {b.bars.length ? (
          <table className="adm-table"><thead><tr><th>#</th><th>Item</th><th className="num">Count</th></tr></thead>
            <tbody>{b.bars.map((x, i) => (
              <tr key={i}><td className="muted">{i + 1}</td><td>{x.href ? <Link href={x.href}>{x.label}</Link> : x.label}{x.sub && <small className="muted"> · {x.sub}</small>}</td><td className="num">{x.value.toLocaleString("en-NZ")}</td></tr>
            ))}</tbody></table>
        ) : empty}
      </section>
    );
  }
  return (
    <section className="adm-panel">
      <h3>{b.title}</h3>
      {b.hint && <small className="muted">{b.hint}</small>}
      {b.bars.length ? (
        <ol className="adm-barlist">
          {b.bars.map((x, i) => (
            <li key={i} title={`${x.label}: ${x.value.toLocaleString("en-NZ")}`}>
              <div className="adm-barlist-top">
                <span className="adm-barlist-label">{x.href ? <Link href={x.href}>{x.label}</Link> : x.label}{x.sub && <small className="muted"> · {x.sub}</small>}</span>
                <span className="adm-barlist-n">{x.value.toLocaleString("en-NZ")}</span>
              </div>
              <span className="adm-track"><span className="adm-fill" style={{ width: `${Math.max(2, (x.value / max) * 100)}%` }} /></span>
            </li>
          ))}
        </ol>
      ) : empty}
    </section>
  );
}

export default async function AdminDashboard({ searchParams }: { searchParams: SP }) {
  if (!(await isAdmin())) redirect("/");
  const sp = await searchParams;
  const view = sp.view === "list" ? "list" : "cards";
  const p = resolvePeriod(sp.range, sp.from, sp.to);
  const { sections, breakdowns, rankings } = await loadMetrics(p);
  const visitors = sections[0].metrics[0];

  const qs = (o: Record<string, string | undefined>) => {
    const all = { range: p.key, from: p.key === "custom" ? p.fromDay : undefined, to: p.key === "custom" ? p.toDay : undefined, view, ...o };
    return "?" + new URLSearchParams(Object.entries(all).filter(([, v]) => v) as [string, string][]).toString();
  };
  const prevLen = p.days.length;

  return (
    <div className="adm">
      <AdminNav active="dashboard" />
      <div className="adm-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">{p.label} · compared with the previous {prevLen === 1 ? "day" : `${prevLen} days`} · New Zealand time</p>
        </div>
        <div className="adm-view" role="group" aria-label="Layout">
          <Link href={qs({ view: "cards" })} className={view === "cards" ? "on" : ""} aria-pressed={view === "cards"}><LayoutGrid size={16} aria-hidden="true" /> Cards</Link>
          <Link href={qs({ view: "list" })} className={view === "list" ? "on" : ""} aria-pressed={view === "list"}><List size={16} aria-hidden="true" /> List</Link>
        </div>
      </div>

      <div className="adm-toolbar">
        <div className="adm-ranges" role="group" aria-label="Period">
          {RANGES.map((r) => <Link key={r.key} href={qs({ range: r.key, from: undefined, to: undefined })} className={p.key === r.key ? "on" : ""}>{r.label}</Link>)}
        </div>
        <form className="adm-custom" action="/admin">
          <input type="hidden" name="range" value="custom" />
          <input type="hidden" name="view" value={view} />
          <label>From <input type="date" name="from" defaultValue={p.fromDay} required /></label>
          <label>To <input type="date" name="to" defaultValue={p.toDay} required /></label>
          <button className={p.key === "custom" ? "btn-accent" : "btn-line"}>Apply</button>
        </form>
      </div>

      {p.days.length > 1 && (
        <section className="adm-panel adm-hero">
          <div className="row-between"><h3>Visitors per day</h3><span className="muted">{visitors.value.toLocaleString("en-NZ")} in total</span></div>
          <DailyBars values={visitors.series ?? []} days={p.days} label="Visitors" />
        </section>
      )}

      {sections.map((s) => (
        <section key={s.id} className="adm-section" aria-labelledby={`sec-${s.id}`}>
          <h2 id={`sec-${s.id}`}>{s.title}</h2>
          {view === "cards" ? (
            <div className="adm-grid">{s.metrics.map((m) => <MetricCard key={m.id} m={m} p={p} />)}</div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead><tr><th>Metric</th><th className="num">This period</th><th className="num">Previous</th><th className="num">Change</th><th className="hide-sm">Trend</th></tr></thead>
                <tbody>{s.metrics.map((m) => (
                  <tr key={m.id}>
                    <td>{m.href ? <Link href={m.href}>{m.label}</Link> : m.label}{m.hint && m.hint !== "Right now" && <small className="muted adm-hint">{m.hint}</small>}</td>
                    <td className="num"><strong>{fmt(m.value, m.format)}</strong></td>
                    <td className="num muted">{m.prev === undefined ? "–" : fmt(m.prev, m.format)}</td>
                    <td className="num"><Delta m={m} /></td>
                    <td className="hide-sm">{m.series && <Sparkline values={m.series} days={p.days} label={m.label} />}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </section>
      ))}

      <section className="adm-section" aria-labelledby="sec-break">
        <h2 id="sec-break">Breakdowns</h2>
        <div className="adm-panels">{breakdowns.map((b) => <BarList key={b.id} b={b} view={view} />)}</div>
      </section>
      <section className="adm-section" aria-labelledby="sec-top">
        <h2 id="sec-top">Top lists</h2>
        <div className="adm-panels">{rankings.map((b) => <BarList key={b.id} b={b} view={view} />)}</div>
      </section>

      <p className="muted adm-privacy">
        Privacy: these numbers are totals only. Visits are counted without cookies and without storing IP addresses or account details
        (a code that changes every day counts unique visitors). Browsers that send “Do Not Track” are not counted. This follows the NZ Privacy Act 2020.
      </p>
    </div>
  );
}
