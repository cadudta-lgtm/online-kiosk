"use client";
// Preços da casa num painel que abre pelo botão de três linhas: a página fica para as fotos.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { List, X } from "@phosphor-icons/react/dist/ssr";

export type PriceCourse = { name: string; note?: string; items: { id: string; href: string; title: string; text: string; price: string }[] };

const OPEN = "br-prices";

export function PriceButton({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => window.dispatchEvent(new Event(OPEN))}>
      <List size={22} weight="bold" /><span>{children}</span>
    </button>
  );
}

export function PriceList({ courses, note, links }: { courses: PriceCourse[]; note?: string; links: string[][] }) {
  const box = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState(0);
  useEffect(() => {
    const open = () => { if (!box.current?.open) box.current?.showModal(); };
    window.addEventListener(OPEN, open);
    return () => window.removeEventListener(OPEN, open);
  }, []);
  const close = () => box.current?.close();
  const course = courses[tab] ?? courses[0];

  return (
    // O toque fora do papel cai no próprio dialog; dentro dele, cai em .br-prices-in.
    <dialog ref={box} className="br-prices" aria-labelledby="br-prices-title" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="br-prices-in">
        <div className="br-prices-head">
          <h2 id="br-prices-title">Prices</h2>
          <button type="button" aria-label="Close" onClick={close}><X size={24} weight="bold" /></button>
        </div>
        <div className="br-tabs" role="group" aria-label="Parts of the menu">
          {courses.map((c, i) => (
            <button key={c.name} type="button" aria-pressed={c === course} onClick={(e) => { setTab(i); e.currentTarget.scrollIntoView({ block: "nearest", inline: "center" }); }}>{c.name}</button>
          ))}
        </div>
        <div className="br-prices-list" key={course.name}>
          {course.note && <p>{course.note}</p>}
          <ul>
            {course.items.map((d) => (
              <li key={d.id}>
                <Link href={d.href} onClick={close}>
                  <span><b>{d.title}</b><small>{d.text}</small></span>
                  <strong>{d.price}</strong>
                </Link>
              </li>
            ))}
          </ul>
          {note && <p>{note}</p>}
        </div>
        <nav className="br-prices-nav" aria-label="On this page">{links.map(([to, label]) => <a key={to} href={to} onClick={close}>{label}</a>)}</nav>
      </div>
    </dialog>
  );
}
