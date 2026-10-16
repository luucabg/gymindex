export function Brand({ compact = false }: { compact?: boolean }) {
  return <span className={`brand${compact ? " brand-compact" : ""}`}>
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M3 7h11v8H3zM18 7h11v8H18zM3 19h11v8H3zM18 19h11v8H18z" fill="currentColor"/><path d="M14 3h4v26h-4z" fill="currentColor"/></svg>
    <span>gymindex<span className="brand-period">.</span></span>
  </span>;
}
