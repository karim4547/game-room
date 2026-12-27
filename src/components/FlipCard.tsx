import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { GAMES } from '../data/games'
import type { TableId } from '../engine/types'

export function CardBack({ game, className = '', iconSize = 40 }: { game: TableId; className?: string; iconSize?: number }) {
  const { color, pattern, icon: Icon } = GAMES[game]
  return (
    <div aria-hidden className={`rounded-3xl border-[6px] border-paper ${className}`} style={{ background: color }}>
      <div className={`pat ${pattern} grid size-full place-items-center rounded-2xl`}>
        <span className="grid place-items-center rounded-full bg-paper text-ink" style={{ width: iconSize * 1.8, height: iconSize * 1.8 }}>
          <Icon size={iconSize} strokeWidth={2.25} />
        </span>
      </div>
    </div>
  )
}

/** Lands face down and turns itself over. Give it a new `key` for every new card. */
export function FlipCard({ game, delay = 0, tilt = 0, className = '', children }: { game: TableId; delay?: number; tilt?: number; className?: string; children: ReactNode }) {
  return (
    <div className={`grid perspective-distant ${className}`}>
      <motion.div
        className="relative transform-3d"
        initial={{ rotateY: 180, y: 60, rotateZ: tilt - 8 }}
        animate={{ rotateY: 0, y: 0, rotateZ: tilt }}
        transition={{ type: 'spring', stiffness: 130, damping: 17, delay }}
      >
        <div className="face">{children}</div>
        <CardBack game={game} className="face transform-[rotateY(180deg)]" />
      </motion.div>
    </div>
  )
}

/** The usual card: one prompt on paper. */
export function PromptCard({ game, note, compact, children }: { game: TableId; note?: string; compact?: boolean; children: string }) {
  const { color, icon: Icon } = GAMES[game]
  const size = compact ? 'text-3xl' : children.length < 14 ? 'text-5xl' : children.length < 38 ? 'text-4xl' : 'text-3xl'
  return (
    <FlipCard game={game} tilt={-1} className={`mx-auto w-full max-w-sm ${compact ? 'h-36 shrink-0' : 'min-h-64 flex-1 max-h-96'}`}>
      <div className={`flex size-full flex-col justify-between rounded-3xl bg-paper text-ink ${compact ? 'p-5' : 'p-6'}`}>
        {!compact && <span className="grid size-11 place-items-center rounded-full" style={{ background: color }}><Icon size={22} strokeWidth={2.5} aria-hidden /></span>}
        <p className={`font-display leading-[1.08] text-balance ${size}`}>{children}</p>
        <p className="min-h-6 font-semibold">{note}</p>
      </div>
    </FlipCard>
  )
}
