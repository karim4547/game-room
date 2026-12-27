import { motion } from 'framer-motion'
import type { GameId } from '../engine/types'
import { CardBack } from './FlipCard'

const FAN: GameId[] = ['closer', 'more-likely', 'five-second', 'blind-ranking', 'hot-takes', 'word-lightning']

/** The lamp, its light and a fanned deck. It is the Mix It Up button. */
export function TableScene({ onOpen }: { onOpen: () => void }) {
  return (
    <motion.button type="button" onClick={onOpen} initial="rest" whileHover="fan" whileTap="fan" animate="rest" className="relative block w-full text-ink">
      <svg viewBox="0 0 390 300" preserveAspectRatio="xMidYMin meet" className="h-75 w-full sm:h-80" aria-hidden>
        <defs>
          <linearGradient id="light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffcf6e" stopOpacity=".6" />
            <stop offset="1" stopColor="#ffcf6e" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M150 62 L240 62 L385 300 L5 300Z" fill="url(#light)" />
        <path d="M195 0V22" stroke="#8a5a45" strokeWidth="4" />
        <ellipse cx="195" cy="62" rx="26" ry="11" fill="#fff0d9" />
        <path d="M172 24q23 -9 46 0l34 36q-57 15 -114 0Z" fill="#c4473f" />
        <path d="M138 60q57 15 114 0l0 5q-57 15 -114 0Z" fill="#ffcf6e" />
      </svg>
      <span className="absolute inset-x-0 top-24 flex justify-center">
        {FAN.map((id, i) => {
          const at = i - (FAN.length - 1) / 2
          return (
            <motion.span
              key={id}
              className="absolute origin-[50%_170%]"
              variants={{ rest: { rotate: at * 11 }, fan: { rotate: at * 15 } }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            >
              <CardBack game={id} iconSize={20} className="h-32 w-22 !rounded-2xl !border-4 shadow-[-3px_3px_0_#2a102033]" />
            </motion.span>
          )
        })}
      </span>
      <span className="absolute inset-x-0 bottom-0 grid justify-center">
        <span className="rounded-2xl bg-lamp px-8 py-3 text-center">
          <span className="block font-display text-3xl leading-none">Mix it up</span>
          <span className="mt-1 block font-semibold">Every game, one shuffled deck</span>
        </span>
      </span>
    </motion.button>
  )
}
