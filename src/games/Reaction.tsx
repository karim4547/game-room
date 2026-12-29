import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Button } from '../components/ui'
import { now } from '../lib/clock'
import { countWins, FALSE_START, roundWinner } from '../lib/duel'
import { useDuelEnd } from '../hooks/useGameEnd'
import { feedback } from '../lib/feedback'
import { Scoreboard, Status } from './duel'
import { lookOf, other, SIDES, type GameProps } from './types'
import type { Side } from '../engine/types'

const TOO_LATE = 3000
const show = (value: string) => (value === FALSE_START ? 'too early or missed' : `${value} ms`)

export function Reaction({ turn, me, play, players, act }: GameProps<'reaction'>) {
  const { startedAt, words, log, done } = play
  const round = log.length
  const score = countWins('reaction', log)
  const winner = done ? (score[0] > score[1] ? 0 : 1) : null
  useDuelEnd(done, winner, me)

  // Each phone times itself from the moment its own lamp lights up, so a slow connection costs nobody.
  const [lit, setLit] = useState(false)
  const litAt = useRef(0)
  const seats: Side[] = me === null ? SIDES : [me]
  const missed = useEffectEvent(() => seats.forEach((s) => { if (words[s] === null) act.word(s, FALSE_START, round, 'reaction') }))

  useEffect(() => {
    if (startedAt === null || done) return
    const wait = startedAt - now()
    const on = setTimeout(() => { litAt.current = performance.now(); setLit(true) }, Math.max(0, wait))
    const off = setTimeout(() => missed(), Math.max(0, wait) + TOO_LATE)
    return () => { clearTimeout(on); clearTimeout(off); setLit(false) }
  }, [startedAt, done])

  const tap = (side: Side) => {
    if (startedAt === null || words[side] !== null || done) return
    const ms = Math.round(performance.now() - litAt.current)
    feedback(lit ? 'tap' : 'bad')
    act.word(side, lit ? String(Math.max(1, ms)) : FALSE_START, round, 'reaction')
  }

  const last = log.at(-1)
  const lastWinner = last ? roundWinner('reaction', last.a, last.b) : null
  const pads = seats.map((side) => (
    <button
      key={side} type="button" aria-label={`${players[side]}: tap when it lights up`} disabled={words[side] !== null}
      onPointerDown={() => tap(side)} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') tap(side) }}
      className={`grid min-h-44 w-full flex-1 touch-none place-items-center rounded-3xl p-5 font-display text-4xl leading-tight ${lit ? 'bg-lamp text-ink' : 'bg-night text-paper'} ${me === null && side === 0 ? 'rotate-180' : ''}`}
    >
      {words[side] !== null ? (words[side] === FALSE_START ? 'Too early!' : 'Got it') : lit ? 'TAP!' : 'Wait for it...'}
    </button>
  ))

  return (
    <>
      <Scoreboard players={players} score={score} />
      {startedAt !== null && !done ? <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3">{pads}</div> : (
        <>
          <div className="mx-auto grid w-full max-w-md gap-1 rounded-3xl bg-rail p-6 text-center">
            {last ? (
              <>
                <p className="font-display text-3xl">{done && winner !== null ? `${players[winner]} wins the duel` : lastWinner === null ? 'Nobody' : `${players[lastWinner]} was faster`}</p>
                <p className="text-lg">{players[0]}: {show(last.a)}</p>
                <p className="text-lg">{players[1]}: {show(last.b)}</p>
              </>
            ) : (
              <>
                <p className="font-display text-3xl">Fingers ready</p>
                <p className="text-lg">{me === null ? 'Put the phone between you. One half each.' : 'The whole screen is your button.'}</p>
              </>
            )}
          </div>
          {!done && (me === null || me === (round % 2 ? other(turn) : turn)
            ? <Button className="mx-auto w-full max-w-md" look={me === null ? 'lamp' : lookOf(me)} onClick={() => act.update({ startedAt: now() + 2200 + Math.random() * 3300 })}>{round ? 'Next round' : 'Start'}</Button>
            : <Status>{players[other(me)]} starts this round</Status>)}
        </>
      )}
    </>
  )
}
