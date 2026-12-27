import { PromptCard } from '../components/FlipCard'
import { Ring } from '../components/Ring'
import { Button } from '../components/ui'
import { useCountdown } from '../hooks/useCountdown'
import { celebrate, feedback } from '../lib/feedback'
import { lookOf, other, type GameProps } from './types'

const LIMIT = 30_000

export function TwoTruths({ card, turn: teller, play, players, send }: GameProps<'two-truths'>) {
  const guesser = other(teller)
  const [guess, lie] = play.picks
  const { done, startedAt, outcome } = play
  const left = useCountdown(done || guess !== null ? null : startedAt, LIMIT, () => {
    if (outcome === 'time') return
    feedback('bad')
    send({ type: 'play', play: { outcome: 'time' } })
  })

  const choose = (n: number) => {
    if (guess === null) return send({ type: 'play', play: { picks: [n, null] } })
    const caught = n === guess
    feedback(caught ? 'good' : 'bad')
    if (caught) celebrate()
    send({ type: 'finish', play: { picks: [guess, n] }, score: { kind: 'lie', teller, caught } })
  }

  const asking = guess === null ? guesser : teller
  return (
    <>
      <PromptCard game="two-truths" note={`${players[teller]} tells three, one is a lie`}>{card.text}</PromptCard>
      <div className="grid min-h-32 place-items-center text-center" aria-live="polite">
        {done ? (
          <div>
            <p className="font-display text-4xl">{guess === lie ? 'Caught!' : 'Fooled!'}</p>
            <p className="mt-1 text-lg">{players[guesser]} guessed {guess! + 1}. The lie was {lie! + 1}.</p>
          </div>
        ) : guess !== null ? (
          <p className="text-xl font-bold">{players[guesser]} says number {guess + 1} is the lie.</p>
        ) : startedAt === null ? (
          <Button look="quiet" onClick={() => send({ type: 'play', play: { startedAt: Date.now() } })}>Start 30 s of questions</Button>
        ) : (
          <Ring left={left} total={LIMIT} size={120} />
        )}
      </div>
      {!done && (
        <div className="mx-auto w-full max-w-md">
          <p className="mb-2 text-center text-lg font-bold">
            {guess === null ? `${players[guesser]}, which one is the lie?` : `${players[teller]}, reveal it: which one was the lie?`}
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((n) => <Button key={`${asking}-${n}`} look={lookOf(asking)} silent={guess !== null} onClick={() => choose(n)}>{n + 1}</Button>)}
          </div>
        </div>
      )}
    </>
  )
}
