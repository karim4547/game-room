import type { ReactNode } from 'react'
import type { Side } from '../engine/types'
import { SIDES } from './types'

/** Both names with their score. The one whose go it is stands out. */
export function Scoreboard({ players, score, turn }: { players: [string, string]; score?: [number, number]; turn?: Side | null }) {
  return (
    <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-3">
      {SIDES.map((s) => (
        <div key={s} className={`flex min-h-12 min-w-0 items-center justify-between gap-2 rounded-2xl px-4 font-bold text-ink transition-opacity ${s ? 'bg-p2' : 'bg-p1'} ${turn === undefined || turn === s ? '' : 'opacity-45'}`}>
          <span className="truncate text-lg">{players[s]}</span>
          {score && <span className="font-display text-2xl">{score[s]}</span>}
        </div>
      ))}
    </div>
  )
}

export function Status({ children, big }: { children: ReactNode; big?: boolean }) {
  return <p aria-live="polite" className={`grid min-h-12 place-items-center text-center text-balance ${big ? 'font-display text-3xl leading-tight' : 'text-lg font-bold'}`}>{children}</p>
}
