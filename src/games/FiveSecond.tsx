import { Check, X } from 'lucide-react'
import { PromptCard } from '../components/FlipCard'
import { Ring } from '../components/Ring'
import { Button } from '../components/ui'
import { useCountdown } from '../hooks/useCountdown'
import { celebrate, feedback } from '../lib/feedback'
import { useOnDone } from '../hooks/useOnDone'
import { now } from '../lib/clock'
import { lookOf, other, type GameProps } from './types'

const LIMIT = 5000

export function FiveSecond({ card, turn, me, play, players, stats, act }: GameProps<'five-second'>) {
  const { startedAt, done, outcome } = play
  const timeUp = outcome === 'time'
  const left = useCountdown(done ? null : startedAt, LIMIT, () => {
    if (timeUp) return
    feedback('bad')
    act.update({ outcome: 'time' })
  })
  const text = card.text.replaceAll('{me}', players[turn]).replaceAll('{them}', players[other(turn)])

  const finish = (nailed: boolean) => {
    const ms = Math.min(LIMIT, now() - (startedAt ?? 0))
    act.finish({ kind: 'five', side: turn, nailed, ms }, { outcome: nailed ? `Nailed it in ${(ms / 1000).toFixed(1)} s` : 'Passed' })
  }

  useOnDone(done, () => {
    const streak = stats.five.streak[turn]
    feedback(streak ? 'good' : 'bad')
    if (streak && streak % 3 === 0) celebrate()
  })

  // On two phones the reader runs the card, and the prompt stays hidden from whoever answers.
  const answering = me === turn
  const reader = players[other(turn)]

  return (
    <>
      <PromptCard game="five-second" note={answering ? `${reader} reads, you answer` : `${reader} reads, ${players[turn]} answers`}>
        {answering && startedAt === null ? `Get ready, ${reader} is reading` : text}
      </PromptCard>
      <div className="grid min-h-36 place-items-center text-center" aria-live="polite">
        {done ? (
          <div>
            <p className="font-display text-4xl">{outcome}</p>
            <p className="mt-1 text-lg">{players[turn]}'s streak: {stats.five.streak[turn]}</p>
          </div>
        ) : startedAt === null ? answering ? (
          <p className="text-lg font-bold">Your 5 seconds begin when {reader} taps Start.</p>
        ) : (
          <button
            type="button" onClick={() => { feedback('tap'); act.update({ startedAt: now() }) }}
            className="size-36 rounded-full border-[14px] border-rail bg-lamp font-display text-3xl text-ink transition-transform active:scale-95"
          >Start</button>
        ) : (
          <Ring left={left} total={LIMIT}>{timeUp ? <span className="font-display text-3xl">Time!</span> : undefined}</Ring>
        )}
      </div>
      {answering ? (
        <p className="grid min-h-13 place-items-center text-center text-lg font-bold">{!done && (startedAt === null ? 'Listen up' : `Say it out loud. ${reader} is the judge.`)}</p>
      ) : (
      <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-3">
        <Button silent look="quiet" disabled={startedAt === null || done} onClick={() => finish(false)}><X aria-hidden /> Pass</Button>
        <Button silent look={lookOf(turn)} disabled={startedAt === null || done} onClick={() => finish(true)}><Check aria-hidden /> Nailed it</Button>
      </div>
      )}
    </>
  )
}
