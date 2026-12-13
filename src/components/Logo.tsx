/** Marca Kiosk: a palavra com um pequeno toldo listrado sobre o K. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`logo ${className}`} aria-label="Kiosk">
      <svg className="logo-awning" viewBox="0 0 40 16" aria-hidden="true">
        <path d="M2 2h36v8H2z" fill="currentColor" opacity="0" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${2 + i * 7.2} 2h7.2v7a3.6 3.6 0 0 1-7.2 0z`} fill={i % 2 ? "var(--paper)" : "var(--awning)"} />
        ))}
        <path d="M1 2.2h38" stroke="var(--awning)" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span className="logo-word" aria-hidden="true">Kiosk</span>
    </span>
  );
}
