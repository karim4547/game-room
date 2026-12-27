import { motion } from 'framer-motion'
import { PromptCard } from '../components/FlipCard'
import { useOnDone } from '../hooks/useOnDone'
import { celebrate, feedback } from '../lib/feedback'
import { other, SIDES, type GameProps } from './types'

export function MoreLikely({ card, me, play, players, stats, act }: GameProps<'more-likely'>) {
  const { picks, done } = play
  const voted = done || (me !== null && picks[me] !== null)
  const agreed = me !== null && done && picks[0] === picks[1]

  useOnDone(done, () => {
    feedback('good')
    if (agreed) celebrate()
  })

  const vote = (side: 0 | 1) => {
    if (me === null) return act.finish({ kind: 'vote', sides: [side] }, { picks: [side, null] })
    feedback('tap')
    act.pick(me, side, { game: 'vote' })
  }

  const status = me === null || !voted
    ? "Who's more likely to..."
    : !done ? `Voted. Waiting for ${players[other(me)]}` : agreed ? `You both said ${players[picks[0] as 0 | 1]}` : 'You disagree'

  return (
    <>
      <p className="text-center text-xl font-bold" aria-live="polite">{status}</p>
      <PromptCard game="more-likely" note={card.category}>{card.text}</PromptCard>
      <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-3">
        {SIDES.map((side) => {
          const chosen = me === null || done ? picks.includes(side) : picks[me] === side
          const voters = me !== null && done ? SIDES.filter((s) => picks[s] === side).map((s) => (s === me ? 'You' : players[s])) : []
          return (
            <button
              key={side} type="button" disabled={voted} aria-pressed={chosen} onClick={() => vote(side)}
              className={`grid min-w-0 content-start justify-items-center rounded-3xl px-3 py-4 text-ink transition active:scale-95 ${side ? 'bg-p2' : 'bg-p1'} ${voted && !chosen ? 'opacity-50' : ''}`}
            >
              <span className="max-w-full truncate text-xl font-bold">{players[side]}</span>
              <motion.span key={stats.votes[side]} initial={{ scale: done && chosen ? 1.7 : 1 }} animate={{ scale: 1 }} className="font-display text-5xl leading-tight tabular-nums">{stats.votes[side]}</motion.span>
              {me !== null && <span className="min-h-6 max-w-full truncate font-semibold">{voters.length > 0 && `Vote: ${voters.join(', ')}`}</span>}
            </button>
          )
        })}
      </div>
    </>
  )
}
