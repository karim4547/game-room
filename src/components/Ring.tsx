import type { ReactNode } from 'react'

/** Round countdown. Drains clockwise and turns red near the end. */
export function Ring({ left, total, size = 144, children }: { left: number; total: number; size?: number; children?: ReactNode }) {
  const share = left / total
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r="44" fill="none" strokeWidth="10" className="stroke-rail" />
        <circle
          cx="50" cy="50" r="44" fill="none" strokeWidth="10" strokeLinecap="round" pathLength={1}
          strokeDasharray={`${share} 1`} opacity={share > 0 ? 1 : 0}
          className={share <= 0.4 ? 'stroke-alarm' : 'stroke-lamp'}
        />
      </svg>
      <div className="relative">{children ?? <Seconds left={left} />}</div>
    </div>
  )
}

export const Seconds = ({ left }: { left: number }) => (
  <span role="timer" className="font-display text-5xl tabular-nums">{Math.ceil(left / 1000)}</span>
)
