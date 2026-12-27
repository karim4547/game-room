import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { FlipCard } from '../components/FlipCard'
import { Ring } from '../components/Ring'
import { useCountdown } from '../hooks/useCountdown'
import { celebrate, feedback } from '../lib/feedback'
import { useOnDone } from '../hooks/useOnDone'
import { now } from '../lib/clock'
import { GRACE, other, SIDES, type GameProps } from './types'

const LIMIT = 2000
const READING_TIME = 1500
const RULE = { game: 'match' } as const

export function ThisOrThat({ card, turn, me, play, players, settings, act }: GameProps<'this-or-that'>) {
  const { picks, done, startedAt } = play
  // Two phones: you pick for yourself, at the same time. One phone: take turns.
  const picker = me ?? (picks[turn] === null ? turn : other(turn))
  const locked = done || picks[picker] !== null
  const running = settings.rapid && !done

  const needsStart = running && startedAt === null && (me === null || me === turn)
  useEffect(() => {
    if (needsStart) act.update({ startedAt: now() + READING_TIME })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsStart])

  const pick = (choice: number) => {
    if (locked) return
    feedback(choice < 0 ? 'bad' : 'tap')
    act.pick(picker, choice, RULE, me === null)
  }
  const left = useCountdown(running ? startedAt : null, LIMIT, () => pick(-1))
  useCountdown(running && me !== null ? startedAt : null, LIMIT + GRACE, () => act.timeUp(RULE))

  useOnDone(done, () => {
    if (picks[0] !== picks[1] || picks[0] === -1) return
    feedback('good')
    celebrate()
  })

  // A swipe also ends in a click on the card under the finger, so ignore that click.
  const swiped = useRef(false)
  const tap = (choice: number) => { if (!swiped.current) pick(choice) }

  const late = SIDES.filter((s) => picks[s] === -1).map((s) => players[s])
  const status = !done
    ? me === null ? `${players[picker]}, tap or swipe to your pick` : locked ? `Locked in. Waiting for ${players[other(me)]}` : 'Tap or swipe to your pick'
    : late.length ? `Too slow, ${late.join(' and ')}` : picks[0] === picks[1] ? 'Same pick!' : 'Split decision'

  return (
    <>
      <motion.div
        className="mx-auto grid max-h-96 min-h-64 w-full max-w-md flex-1 touch-pan-y grid-cols-2 gap-5"
        drag={locked ? false : 'x'} dragSnapToOrigin dragElastic={0.35} dragConstraints={{ left: 0, right: 0 }}
        onDragStart={() => { swiped.current = true }}
        onDragEnd={(_, { offset }) => {
          if (Math.abs(offset.x) > 60) pick(offset.x < 0 ? 0 : 1)
          setTimeout(() => { swiped.current = false }, 50)
        }}
      >
        {[card.a, card.b].map((text, i) => (
          <FlipCard key={i} game="this-or-that" delay={i * 0.12} tilt={i ? 1.5 : -1.5}>
            <button
              type="button" disabled={locked} aria-pressed={me !== null && picks[me] === i} onClick={() => tap(i)}
              className={`flex size-full flex-col justify-between rounded-3xl p-4 text-left text-ink transition-opacity ${i ? 'bg-paper' : 'bg-[#f47a62]'} ${(done && !picks.includes(i)) || (!done && me !== null && locked && picks[me] !== i) ? 'opacity-50' : ''}`}
            >
              <span className="font-display text-2xl min-[380px]:text-[1.7rem] leading-[1.08] text-balance hyphens-auto">{text}</span>
              <span className="flex min-h-9 flex-wrap gap-1.5">
                {done && SIDES.filter((s) => picks[s] === i).map((s) => (
                  <motion.span key={s} initial={{ scale: 0 }} animate={{ scale: 1 }} className="max-w-full truncate rounded-lg bg-ink px-2.5 py-1 font-bold text-paper">{players[s]}</motion.span>
                ))}
              </span>
            </button>
          </FlipCard>
        ))}
      </motion.div>
      <div className="flex min-h-28 flex-col items-center justify-center gap-2 text-center" aria-live="polite">
        {running && <Ring left={left} total={LIMIT} size={72}><span role="timer" className="font-display text-2xl tabular-nums">{(left / 1000).toFixed(1)}</span></Ring>}
        <p className={done ? 'font-display text-3xl' : 'text-lg font-bold'}>{status}</p>
        {!locked && picks[other(picker)] !== null && !running && <p>{players[other(picker)]} is locked in.</p>}
      </div>
    </>
  )
}
