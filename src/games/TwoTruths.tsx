import { PromptCard } from '../components/FlipCard'
import { Ring } from '../components/Ring'
import { Button } from '../components/ui'
import { useCountdown } from '../hooks/useCountdown'
import { celebrate, feedback } from '../lib/feedback'
import { useOnDone } from '../hooks/useOnDone'
import { now } from '../lib/clock'
import { lookOf, other, type GameProps } from './types'
import type { Side } from '../engine/types'

const LIMIT = 30_000

export function TwoTruths({ card, turn: teller, me, play, players, act }: GameProps<'two-truths'>) {
  const guesser = other(teller)
  const [guess, lie] = play.picks
  const { done, startedAt, outcome } = play
  const left = useCountdown(done || guess !== null ? null : startedAt, LIMIT, () => {
    if (outcome === 'time') return
    feedback('bad')
    act.update({ outcome: 'time' })
  })
  useOnDone(done, () => {
    feedback(guess === lie ? 'good' : 'bad')
    if (guess === lie) celebrate()
  })

  // One phone: the guess, then the reveal. Two phones: each fills in their own part.
  const asking = me ?? (guess === null ? guesser : teller)
  const slot: Side = asking === guesser ? 0 : 1
  const mine = play.picks[slot]
  const question = me === null
    ? guess === null ? `${players[guesser]}, which one is the lie?` : `${players[teller]}, reveal it: which one was the lie?`
    : mine !== null
      ? slot === 0 ? `You guessed ${mine + 1}. Waiting for ${players[teller]}` : `The lie is ${mine + 1}. Waiting for ${players[guesser]}`
      : slot === 0 ? 'Which one is the lie?' : `Which one is your lie? ${players[guesser]} can't see this.`

  return (
    <>
      <PromptCard game="two-truths" note={me === teller ? 'Tell three, one is a lie' : `${players[teller]} tells three, one is a lie`}>{card.text}</PromptCard>
      <div className="grid min-h-32 place-items-center text-center" aria-live="polite">
        {done ? (
          <div>
            <p className="font-display text-4xl">{guess === lie ? 'Caught!' : 'Fooled!'}</p>
            <p className="mt-1 text-lg">{players[guesser]} guessed {guess! + 1}. The lie was {lie! + 1}.</p>
          </div>
        ) : guess !== null && me === null ? (
          <p className="text-xl font-bold">{players[guesser]} says number {guess + 1} is the lie.</p>
        ) : startedAt === null ? (
          <Button look="quiet" onClick={() => act.update({ startedAt: now() })}>Start 30 s of questions</Button>
        ) : (
          <Ring left={left} total={LIMIT} size={120} />
        )}
      </div>
      {!done && (
        <div className="mx-auto w-full max-w-md">
          <p className="mb-2 text-center text-lg font-bold">
            {question}
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((n) => <Button key={`${asking}-${n}`} look={mine === null || mine === n ? lookOf(asking) : 'quiet'} disabled={mine !== null} className="disabled:opacity-100" onClick={() => act.pick(slot, n, { game: 'lie', teller })}>{n + 1}</Button>)}
          </div>
        </div>
      )}
    </>
  )
}
