import { ThumbsDown, ThumbsUp } from 'lucide-react'
import { PromptCard } from '../components/FlipCard'
import { Ring } from '../components/Ring'
import { Button } from '../components/ui'
import { useCountdown } from '../hooks/useCountdown'
import { feedback } from '../lib/feedback'
import { SIDES, type GameProps } from './types'

const LIMIT = 15_000

export function HotTakes({ card, turn, play, players, send }: GameProps<'hot-takes'>) {
  const { picks, done, startedAt, outcome } = play
  const left = useCountdown(done ? null : startedAt, LIMIT, () => {
    if (outcome === 'time') return
    feedback('bad')
    send({ type: 'play', play: { outcome: 'time' } })
  })

  const vote = (side: 0 | 1, value: number) => {
    const next: typeof picks = side === 0 ? [value, picks[1]] : [picks[0], value]
    if (next[0] === null || next[1] === null) return send({ type: 'play', play: { picks: next } })
    send({ type: 'finish', play: { picks: next }, score: { kind: 'take', agreed: next[0] === next[1] } })
  }

  return (
    <>
      <PromptCard game="hot-takes" note={`${players[turn]} has to defend it`}>{card.text}</PromptCard>
      <div className="grid min-h-28 place-items-center text-center" aria-live="polite">
        {done ? (
          <p className="font-display text-3xl">{picks[0] !== picks[1] ? 'You two need to talk' : picks[0] ? 'You both agree' : 'You both disagree'}</p>
        ) : startedAt === null ? (
          <Button look="quiet" onClick={() => send({ type: 'play', play: { startedAt: Date.now() } })}>Start {players[turn]}'s 15 s</Button>
        ) : (
          <Ring left={left} total={LIMIT} size={108} />
        )}
      </div>
      <div className="mx-auto grid w-full max-w-md gap-3">
        {SIDES.map((side) => (
          <div key={side} role="group" aria-label={`${players[side]}'s vote`} className="grid grid-cols-[1fr_auto_auto] items-center gap-2">
            <span className={`truncate text-lg font-bold ${side ? 'text-p2' : 'text-p1'}`}>{players[side]}</span>
            {([[1, 'Agree', ThumbsUp], [0, 'Disagree', ThumbsDown]] as const).map(([value, label, Icon]) => (
              <Button key={label} disabled={done} aria-pressed={picks[side] === value} look={picks[side] === value ? (side ? 'p2' : 'p1') : 'quiet'} className="!px-3 !text-base disabled:opacity-100" onClick={() => vote(side, value)}>
                <Icon size={18} aria-hidden /> {label}
              </Button>
            ))}
          </div>
        ))}
      </div>
    </>
  )
}
