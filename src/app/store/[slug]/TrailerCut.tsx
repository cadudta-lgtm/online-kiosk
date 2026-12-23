import type { Cut } from "@/lib/trailerCuts";

/** Um produto recortado da foto original, solto sobre a página. id: um por lugar da página. */
export function TrailerCut({ cut, id, alt }: { cut: Cut; id: string; alt?: string }) {
  return (
    <svg className="tk-cut" viewBox={cut.box.join(" ")} role={alt ? "img" : undefined} aria-label={alt} aria-hidden={!alt}>
      <clipPath id={`cut-${id}`}><path d={cut.d} /></clipPath>
      <image href={cut.img} width={1024} height={1536} clipPath={`url(#cut-${id})`} />
    </svg>
  );
}
