import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { FlipCard } from '../components/FlipCard'
import { Ring } from '../components/Ring'
import { useCountdown } from '../hooks/useCountdown'
import { celebrate, feedback } from '../lib/feedback'
import { other, SIDES, type GameProps } from './types'

const LIMIT = 2000
const READING_TIME = 1500

export function ThisOrThat({ card, turn, play, players, settings, send }: GameProps<'this-or-that'>) {
  const { picks, done, startedAt } = play
  const picker = picks[turn] === null ? turn : other(turn)
  const running = settings.rapid && !done

  useEffect(() => {
    if (running && startedAt === null) send({ type: 'play', play: { startedAt: Date.now() + READING_TIME } })
  }, [running, startedAt, send])

  const pick = (choice: number) => {
    if (done) return
    const next: typeof picks = picker === 0 ? [choice, picks[1]] : [picks[0], choice]
    if (next[0] === null || next[1] === null) {
      feedback(choice < 0 ? 'bad' : 'tap')
      return send({ type: 'play', play: { picks: next, startedAt: null } })
    }
    const matched = next[0] === next[1] && choice >= 0
    feedback(matched ? 'good' : choice < 0 ? 'bad' : 'tap')
    if (matched) celebrate()
    send({ type: 'finish', play: { picks: next }, score: { kind: 'sync', matched } })
  }
  const left = useCountdown(running ? startedAt : null, LIMIT, () => pick(-1))

  // A swipe also ends in a click on the card under the finger, so ignore that click.
  const swiped = useRef(false)
  const tap = (choice: number) => { if (!swiped.current) pick(choice) }

  const late = SIDES.filter((s) => picks[s] === -1).map((s) => players[s])
  const status = !done
    ? `${players[picker]}, tap or swipe to your pick`
    : late.length ? `Too slow, ${late.join(' and ')}` : picks[0] === picks[1] ? 'Same pick!' : 'Split decision'

  return (
    <>
      <motion.div
        className="mx-auto grid max-h-96 min-h-64 w-full max-w-md flex-1 touch-pan-y grid-cols-2 gap-5"
        drag={done ? false : 'x'} dragSnapToOrigin dragElastic={0.35} dragConstraints={{ left: 0, right: 0 }}
        onDragStart={() => { swiped.current = true }}
        onDragEnd={(_, { offset }) => {
          if (Math.abs(offset.x) > 60) pick(offset.x < 0 ? 0 : 1)
          setTimeout(() => { swiped.current = false }, 50)
        }}
      >
        {[card.a, card.b].map((text, i) => (
          <FlipCard key={i} game="this-or-that" delay={i * 0.12} tilt={i ? 1.5 : -1.5}>
            <button
              type="button" disabled={done} onClick={() => tap(i)}
              className={`flex size-full flex-col justify-between rounded-3xl p-4 text-left text-ink transition-opacity ${i ? 'bg-paper' : 'bg-[#f47a62]'} ${done && !picks.includes(i) ? 'opacity-50' : ''}`}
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
        {!done && picks[other(picker)] !== null && !running && <p>{players[other(picker)]} is locked in.</p>}
      </div>
    </>
  )
}
