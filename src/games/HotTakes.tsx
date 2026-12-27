import { ThumbsDown, ThumbsUp } from 'lucide-react'
import { PromptCard } from '../components/FlipCard'
import { Ring } from '../components/Ring'
import { Button } from '../components/ui'
import { useCountdown } from '../hooks/useCountdown'
import { feedback } from '../lib/feedback'
import { useOnDone } from '../hooks/useOnDone'
import { now } from '../lib/clock'
import { SIDES, type GameProps } from './types'

const LIMIT = 15_000

export function HotTakes({ card, turn, me, play, players, act }: GameProps<'hot-takes'>) {
  const { picks, done, startedAt, outcome } = play
  const left = useCountdown(done ? null : startedAt, LIMIT, () => {
    if (outcome === 'time') return
    feedback('bad')
    act.update({ outcome: 'time' })
  })

  useOnDone(done, () => feedback('good'))
  const vote = (side: 0 | 1, value: number) => act.pick(side, value, { game: 'take' })

  return (
    <>
      <PromptCard game="hot-takes" note={me === turn ? 'You have to defend it' : `${players[turn]} has to defend it`}>{card.text}</PromptCard>
      <div className="grid min-h-28 place-items-center text-center" aria-live="polite">
        {done ? (
          <p className="font-display text-3xl">{picks[0] !== picks[1] ? 'You two need to talk' : picks[0] ? 'You both agree' : 'You both disagree'}</p>
        ) : startedAt === null ? (
          <Button look="quiet" onClick={() => act.update({ startedAt: now() })}>Start {players[turn]}'s 15 s</Button>
        ) : (
          <Ring left={left} total={LIMIT} size={108} />
        )}
      </div>
      <div className="mx-auto grid w-full max-w-md gap-3">
        {SIDES.map((side) => {
          const theirs = me !== null && side !== me && !done
          return (
            <div key={side} role="group" aria-label={`${players[side]}'s vote`} className="grid min-h-13 grid-cols-[1fr_auto_auto] items-center gap-2">
              <span className={`truncate text-lg font-bold ${side ? 'text-p2' : 'text-p1'}`}>{players[side]}</span>
              {theirs ? <span className="col-span-2 pr-1 font-semibold">{picks[side] === null ? 'Still thinking' : 'Voted'}</span> : ([[1, 'Agree', ThumbsUp], [0, 'Disagree', ThumbsDown]] as const).map(([value, label, Icon]) => (
                <Button key={label} disabled={done} aria-pressed={picks[side] === value} look={picks[side] === value ? (side ? 'p2' : 'p1') : 'quiet'} className="!px-3 !text-base disabled:opacity-100" onClick={() => vote(side, value)}>
                  <Icon size={18} aria-hidden /> {label}
                </Button>
              ))}
            </div>
          )
        })}
      </div>
    </>
  )
}
