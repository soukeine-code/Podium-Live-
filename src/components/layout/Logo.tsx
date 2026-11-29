export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-lg font-extrabold tracking-tight ${className}`}>
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden><rect x="12" y="8" width="8" height="18" rx="1.5" fill="#F5C451" /><rect x="3" y="14" width="8" height="12" rx="1.5" fill="#C0C7D1" /><rect x="21" y="17" width="8" height="9" rx="1.5" fill="#CD7F32" /></svg>
      Podium Live
    </span>
  )
}
