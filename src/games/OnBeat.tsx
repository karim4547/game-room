import { Check, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { FlipCard } from '../components/FlipCard'
import { Button } from '../components/ui'
import { hash, rng } from '../engine/deck'
import { useOnDone } from '../hooks/useOnDone'
import { now } from '../lib/clock'
import { celebrate, drum, feedback } from '../lib/feedback'
import { lookOf, other, type GameProps } from './types'

const ROUNDS = 4
const COUNT_IN = 4
const WORDS = 8
const BEATS = COUNT_IN + WORDS
/** Milliseconds per beat. Every round is faster. */
const beatLength = (round: number) => 560 - round * 55

/** Where we are `ms` after the start: a round, and a beat in it. null when it is over. */
function placeAt(ms: number) {
  for (let round = 0; round < ROUNDS; round++) {
    const length = beatLength(round) * BEATS
    if (ms < length) return { round, beat: Math.floor(ms / beatLength(round)) }
    ms -= length
  }
  return null
}

/** Eight pictures per round, the same on both phones, never three in a row. */
function makeRounds(items: [string, string][]) {
  const random = rng(hash(items.map(([, word]) => word).join()))
  return Array.from({ length: ROUNDS }, () => {
    const row: number[] = []
    while (row.length < WORDS) {
      const next = Math.floor(random() * items.length)
      if (row.at(-1) !== next || row.at(-2) !== next) row.push(next)
    }
    return row
  })
}

export function OnBeat({ card, turn, me, play, players, act }: GameProps<'on-beat'>) {
  const { startedAt, done, outcome } = play
  const rounds = useMemo(() => makeRounds(card.items), [card.items])
  const [elapsed, setElapsed] = useState(0)
  const playing = startedAt !== null && !done
  const at = playing ? placeAt(Math.max(0, elapsed)) : null
  const over = playing && at === null
  const beat = at ? at.round * BEATS + at.beat : -1
  const performing = me === null || me === turn
  const judging = me === null || me !== turn

  useEffect(() => {
    if (!playing || startedAt === null) return
    let frame = 0
    const tick = () => {
      const ms = now() - startedAt
      setElapsed(ms)
      if (placeAt(Math.max(0, ms))) frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [playing, startedAt])

  // Only one phone drums, or the call would echo it.
  useEffect(() => {
    if (beat >= 0 && performing) drum(beat % 4 === 0)
  }, [beat, performing])

  useOnDone(done, () => {
    feedback(outcome === 'nailed' ? 'good' : 'bad')
    if (outcome === 'nailed') celebrate()
  })
  const judge = (nailed: boolean) => act.finish({ kind: 'beat', side: turn, nailed }, { outcome: nailed ? 'nailed' : 'slipped' })

  const row = rounds[at?.round ?? 0]
  const current = at ? at.beat - COUNT_IN : -1
  const title = done
    ? outcome === 'nailed' ? `${players[turn]} nailed it` : `${players[turn]} slipped`
    : over ? 'Done! How was it?' : at ? current < 0 ? `Round ${at.round + 1}: ${COUNT_IN - at.beat}` : `Round ${at.round + 1}` : me === turn ? 'Your turn' : `${players[turn]}'s turn`

  return (
    <>
      <p className="text-center font-display text-3xl" aria-live="polite">{title}</p>
      {at ? (
        <div className="mx-auto grid w-full max-w-md grid-cols-4 gap-2">
          {row.map((item, i) => (
            <div key={i} className={`grid aspect-[4/5] min-w-0 place-content-center justify-items-center rounded-2xl text-ink ${i === current ? 'scale-108 bg-lamp' : 'bg-paper'} ${i < current ? 'opacity-50' : ''}`}>
              <span className="text-4xl leading-tight" aria-hidden>{card.items[item][0]}</span>
              <span className="text-sm font-bold">{card.items[item][1]}</span>
            </div>
          ))}
        </div>
      ) : (
        <FlipCard game="on-beat" tilt={-1} className="mx-auto h-64 w-full max-w-sm">
          <div className="grid size-full place-content-center gap-4 rounded-3xl bg-paper p-5 text-center text-ink">
            <div className="flex justify-center gap-3 text-5xl">{card.items.map(([picture, word]) => <span key={word} role="img" aria-label={word}>{picture}</span>)}</div>
            <p className="font-display text-3xl leading-tight text-balance">{card.items.map(([, word]) => word).join(', ')}</p>
            <p className="font-semibold">Say each picture as it lights up. Four rounds, each one faster.</p>
          </div>
        </FlipCard>
      )}
      {!done && startedAt === null && (performing
        ? <Button className="mx-auto w-full max-w-md" onClick={() => act.update({ startedAt: now() + (me === null ? 200 : 600) })}>Start the beat</Button>
        : <p className="grid min-h-13 place-items-center text-center text-lg font-bold">Listen and watch. You're the judge.</p>)}
      {playing && (judging ? (
        <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-3">
          <Button silent look="quiet" onClick={() => judge(false)}><X aria-hidden /> Slipped</Button>
          <Button silent look={lookOf(turn)} disabled={!over} onClick={() => judge(true)}><Check aria-hidden /> Nailed it</Button>
        </div>
      ) : <p className="grid min-h-13 place-items-center text-center text-lg font-bold">{over ? `${players[other(turn)]} is judging` : 'Out loud, on the beat'}</p>)}
    </>
  )
}
