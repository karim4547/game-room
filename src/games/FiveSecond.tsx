import { Check, X } from 'lucide-react'
import { PromptCard } from '../components/FlipCard'
import { Ring } from '../components/Ring'
import { Button } from '../components/ui'
import { useCountdown } from '../hooks/useCountdown'
import { celebrate, feedback } from '../lib/feedback'
import { other, type GameProps } from './types'

const LIMIT = 5000

export function FiveSecond({ card, turn, play, players, stats, send }: GameProps<'five-second'>) {
  const { startedAt, done, outcome } = play
  const timeUp = outcome === 'time'
  const left = useCountdown(done ? null : startedAt, LIMIT, () => {
    if (timeUp) return
    feedback('bad')
    send({ type: 'play', play: { outcome: 'time' } })
  })
  const text = card.text.replaceAll('{me}', players[turn]).replaceAll('{them}', players[other(turn)])

  const finish = (nailed: boolean) => {
    const ms = Math.min(LIMIT, Date.now() - (startedAt ?? 0))
    feedback(nailed ? 'good' : 'bad')
    if (nailed && (stats.five.streak[turn] + 1) % 3 === 0) celebrate()
    send({ type: 'finish', play: { outcome: nailed ? `Nailed it in ${(ms / 1000).toFixed(1)} s` : 'Passed' }, score: { kind: 'five', side: turn, nailed, ms } })
  }

  return (
    <>
      <PromptCard game="five-second" note={`${players[other(turn)]} reads, ${players[turn]} answers`}>{text}</PromptCard>
      <div className="grid min-h-36 place-items-center text-center" aria-live="polite">
        {done ? (
          <div>
            <p className="font-display text-4xl">{outcome}</p>
            <p className="mt-1 text-lg">{players[turn]}'s streak: {stats.five.streak[turn]}</p>
          </div>
        ) : startedAt === null ? (
          <button
            type="button" onClick={() => { feedback('tap'); send({ type: 'play', play: { startedAt: Date.now() } }) }}
            className="size-36 rounded-full border-[14px] border-rail bg-lamp font-display text-3xl text-ink transition-transform active:scale-95"
          >Start</button>
        ) : (
          <Ring left={left} total={LIMIT}>{timeUp ? <span className="font-display text-3xl">Time!</span> : undefined}</Ring>
        )}
      </div>
      <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-3">
        <Button silent look="quiet" disabled={startedAt === null || done} onClick={() => finish(false)}><X aria-hidden /> Pass</Button>
        <Button silent look={lookFor(turn)} disabled={startedAt === null || done} onClick={() => finish(true)}><Check aria-hidden /> Nailed it</Button>
      </div>
    </>
  )
}

const lookFor = (side: 0 | 1) => (side ? 'p2' : 'p1')
