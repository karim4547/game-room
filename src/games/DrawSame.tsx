import { PromptCard } from '../components/FlipCard'
import { Canvas } from '../components/Canvas'
import { Easel } from '../components/Easel'
import { Button } from '../components/ui'
import { useCountdown } from '../hooks/useCountdown'
import { useOnDone } from '../hooks/useOnDone'
import { now } from '../lib/clock'
import { celebrate, feedback } from '../lib/feedback'
import { Status } from './duel'
import { GRACE, lookOf, other, SIDES, type GameProps } from './types'

const LIMIT = 60_000

export function DrawSame({ card, me, play, players, act }: GameProps<'draw-same'>) {
  const { ink, words, startedAt, done } = play
  useOnDone(done, () => { feedback('good'); celebrate() })
  const ready = me !== null && words[me] !== null
  const hand = () => { if (me !== null && !ready) act.word(me, 'done', 0, 'both') }
  const left = useCountdown(done ? null : startedAt, LIMIT, hand)
  useCountdown(done ? null : startedAt, LIMIT + GRACE, () => act.finish({ kind: 'shared' }))
  if (me === null) return null

  if (done) return (
    <>
      <Status big>{card.text}</Status>
      <div className="mx-auto grid w-full max-w-2xl gap-4 min-[480px]:grid-cols-2">
        {SIDES.map((s) => (
          <figure key={s} className="mx-auto grid w-full max-w-72 gap-1.5">
            <Canvas strokes={ink[s]} label={`${players[s]}'s drawing`} />
            <figcaption className={`truncate text-center font-display text-xl ${s ? 'text-p2' : 'text-p1'}`}>{players[s]}</figcaption>
          </figure>
        ))}
      </div>
    </>
  )
  if (startedAt === null) return (
    <>
      <PromptCard game="draw-same" note="60 seconds. No peeking, no asking.">{card.text}</PromptCard>
      <Button className="mx-auto w-full max-w-md" onClick={() => act.update({ startedAt: now() + 300 })}>We're both ready</Button>
    </>
  )
  return (
    <>
      <div className="mx-auto flex w-full max-w-md items-center justify-between gap-3">
        <p className="min-w-0 font-display text-xl leading-tight">{card.text}</p>
        <p role="timer" className="font-display text-3xl tabular-nums">{Math.ceil(left / 1000)}</p>
      </div>
      {ready ? <div className="mx-auto w-full max-w-[min(24rem,52dvh)]"><Canvas strokes={ink[me]} label="Your drawing" /></div>
        : <Easel strokes={ink[me]} onInk={(step) => act.ink(me, step)} label="Your drawing" />}
      {ready ? <Status>{players[other(me)]} is still drawing</Status> : <Button look={lookOf(me)} className="mx-auto w-full max-w-md" onClick={hand}>I'm done</Button>}
    </>
  )
}
