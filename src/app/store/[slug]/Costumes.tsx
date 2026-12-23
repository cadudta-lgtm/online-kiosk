"use client";
// Fantasias por cor: tocar numa cor mostra as fotos dela, e o botão leva essa cor para o pedido.
import { useState } from "react";
import { HUES, type Hue, type Troupe } from "@/lib/troupes";

export function Costumes({ costumes }: Pick<Troupe, "costumes">) {
  const [hue, setHue] = useState<Hue>(costumes[0].hue);
  const now = costumes.find((c) => c.hue === hue)!;
  return (
    <section id="costumes" className="pd-costumes" style={{ "--hue": HUES[hue][0], "--hue2": HUES[hue][1] } as React.CSSProperties}>
      <div className="pd-in">
        <div className="pd-costumes-top">
          <h2>Costumes by colour</h2>
          <div className="pd-swatches" role="group" aria-label="Costume colour">
            {costumes.map((c) => (
              <button key={c.hue} type="button" aria-pressed={c.hue === hue} onClick={() => setHue(c.hue)} style={{ "--c": HUES[c.hue][0], "--c2": HUES[c.hue][1] } as React.CSSProperties}><i aria-hidden="true" />{c.name}</button>
            ))}
          </div>
        </div>
        <ul className="pd-row" key={hue}>
          {now.photos.map((p) => <li key={p.img} style={{ "--r": p.w / p.h } as React.CSSProperties}><img src={p.img} alt={p.alt} width={p.w} height={p.h} loading="lazy" /></li>)}
        </ul>
        <a href="#plan" className="pd-link" data-hue={hue}>Ask for {now.name.toLowerCase()} in my show</a>
      </div>
    </section>
  );
}
