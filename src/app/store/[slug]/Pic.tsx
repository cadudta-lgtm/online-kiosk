import type { Shot } from "@/lib/rodizio";

/** Foto que preenche o quadro. Com `cut`, mostra só um pedaço de uma foto grande, sem criar outro arquivo. */
export function Pic({ shot: s, className, hidden }: { shot: Shot; className?: string; hidden?: boolean }) {
  if (!s.cut) return <img src={s.img} srcSet={s.sm ? `${s.sm} 1024w, ${s.img} 2048w` : undefined} sizes={s.sm ? "100vw" : undefined} alt={hidden ? "" : s.alt} className={className} style={{ objectPosition: s.pos }} loading="lazy" />;
  return (
    <svg className={className} viewBox={s.cut.box.join(" ")} preserveAspectRatio="xMidYMid slice" role="img" aria-label={s.alt} aria-hidden={hidden || undefined}>
      <image href={s.img} width={s.cut.w} height={s.cut.h} />
    </svg>
  );
}
