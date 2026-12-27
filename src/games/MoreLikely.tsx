import { motion } from 'framer-motion'
import { PromptCard } from '../components/FlipCard'
import { feedback } from '../lib/feedback'
import { SIDES, type GameProps } from './types'

export function MoreLikely({ card, play, players, stats, send }: GameProps<'more-likely'>) {
  return (
    <>
      <p className="text-center text-xl font-bold">Who's more likely to...</p>
      <PromptCard game="more-likely" note={card.category}>{card.text}</PromptCard>
      <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-3">
        {SIDES.map((side) => {
          const voted = play.picks[0] === side
          return (
            <button
              key={side} type="button" disabled={play.done} aria-pressed={voted}
              onClick={() => { feedback('good'); send({ type: 'finish', play: { picks: [side, null] }, score: { kind: 'vote', side } }) }}
              className={`grid min-w-0 justify-items-center rounded-3xl px-3 py-4 text-ink transition active:scale-95 ${side ? 'bg-p2' : 'bg-p1'} ${play.done && !voted ? 'opacity-50' : ''}`}
            >
              <span className="max-w-full truncate text-xl font-bold">{players[side]}</span>
              <motion.span key={stats.votes[side]} initial={{ scale: voted ? 1.7 : 1 }} animate={{ scale: 1 }} className="font-display text-5xl leading-tight tabular-nums">{stats.votes[side]}</motion.span>
            </button>
          )
        })}
      </div>
    </>
  )
}
