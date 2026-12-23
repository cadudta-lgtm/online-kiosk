import { framing } from "@/lib/productLines";

/**
 * Foto que preenche um quadro quadrado ou em pé, respeitando o enquadramento do fim do endereço (ver framing).
 * Sem enquadramento, é a foto comum. O quadro precisa de position: relative e overflow: hidden.
 */
export function FramedPhoto({ src, alt = "", lazy }: { src: string; alt?: string; lazy?: boolean }) {
  const f = framing(src);
  const loading = lazy ? "lazy" : undefined;
  const img = (style: React.CSSProperties) => <img src={f.url} alt={alt} loading={loading} style={{ position: "absolute", height: "auto", maxWidth: "none", objectFit: "fill", ...style }} />;
  if (f.fit)
    return (
      <span style={{ position: "absolute", inset: 0, overflow: "hidden", background: f.top, borderRadius: "inherit" }}>
        {img({ bottom: 0, width: `${1e4 / f.fit.w}%`, left: `${(-f.fit.x / f.fit.w) * 100}%` })}
      </span>
    );
  if (f.crop)
    return (
      <span style={{ position: "absolute", top: 0, bottom: 0, left: "50%", aspectRatio: "1", transform: "translateX(-50%)", overflow: "hidden" }}>
        {img({ width: `${1e4 / f.crop.w}%`, left: `${(-f.crop.x / f.crop.w) * 100}%`, top: `${(-f.crop.y / f.crop.w) * 100}%` })}
      </span>
    );
  return <img src={f.url} alt={alt} loading={loading} style={f.pos ? { objectPosition: f.pos } : undefined} />;
}
