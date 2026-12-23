import { framing } from "@/lib/productLines";

/** Foto que preenche o quadro, com o recorte escrito no fim do endereço (ver framing). */
export function Photo({ src, alt = "", lazy = true }: { src: string; alt?: string; lazy?: boolean }) {
  const f = framing(src);
  const style: React.CSSProperties = f.crop
    ? { transform: `scale(${100 / f.crop.w})`, transformOrigin: `${(f.crop.x / (100 - f.crop.w)) * 100}% ${(f.crop.y / (100 - f.crop.w)) * 100}%` }
    : { objectPosition: f.pos };
  return <span className="gl-photo"><img src={f.url} alt={alt} loading={lazy ? "lazy" : undefined} style={style} /></span>;
}
