/** A frame holding smaller frames: one image, a copy at each width. */
export function RupaMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect x="1" y="1" width="30" height="30" rx="7" fill="currentColor" />
      <g fill="none" stroke="var(--mark-ink, #08090a)" strokeWidth="2.25">
        <rect x="7.5" y="7.5" width="17" height="17" rx="2" />
        <rect x="7.5" y="13.5" width="11" height="11" rx="1.5" />
      </g>
      <rect x="7.5" y="19.5" width="5" height="5" rx="1" fill="var(--mark-ink, #08090a)" />
    </svg>
  )
}
