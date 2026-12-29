import { useState } from 'react'
import { Button } from '../components/ui'
import { WordForm } from '../components/WordForm'
import { hash, rng } from '../engine/deck'
import { useTeamEnd } from '../hooks/useGameEnd'
import { feedback } from '../lib/feedback'
import { Status } from './duel'
import { lookOf, other, type GameProps } from './types'

/** How far off you can be, in steps of 100, for 4, 3 and 2 points. */
const BANDS = [[4, 4], [9, 3], [15, 2]] as const
const pointsFor = (gap: number) => BANDS.find(([max]) => gap <= max)?.[1] ?? 0

const spot = (value: number, radius: number) => {
  const angle = Math.PI * (1 - value / 100)
  return [100 + Math.cos(angle) * radius, 104 - Math.sin(angle) * radius]
}
const wedge = (from: number, to: number) => {
  const [a, b] = [Math.max(0, from), Math.min(100, to)]
  const [x1, y1] = spot(a, 92)
  const [x2, y2] = spot(b, 92)
  return `M100 104L${x1} ${y1}A92 92 0 0 1 ${x2} ${y2}Z`
}

export function Dial({ card, turn: giver, me, play, players, seed, act }: GameProps<'dial'>) {
  const { words, moves, done } = play
  const target = 8 + Math.floor(rng(hash(seed))() * 85)
  const [value, setValue] = useState(50)
  const clue = words[giver]
  const guess = done ? moves[0] : value
  const points = done ? pointsFor(Math.abs(target - moves[0])) : 0
  useTeamEnd(done, points > 0)
  if (me === null) return null
  const giving = me === giver
  const [nx, ny] = spot(guess, 80)

  return (
    <>
      <svg viewBox="0 0 200 112" className="mx-auto w-full max-w-md" role="img" aria-label={giving || done ? `The target is at ${target} of 100` : 'The target is hidden'}>
        <path d={wedge(0, 100)} fill="#fff0d9" />
        {(giving || done) && [...BANDS].reverse().map(([gap, score]) => <path key={score} d={wedge(target - gap, target + gap)} fill={{ 4: '#e0453a', 3: '#ff9d57', 2: '#ffcf6e' }[score]} />)}
        {(!giving || done) && <path d={`M100 104L${nx} ${ny}`} stroke="#2a1020" strokeWidth="5" strokeLinecap="round" />}
        <circle cx="100" cy="104" r="9" fill="#2a1020" />
      </svg>
      <div className="mx-auto -mt-2 flex w-full max-w-md justify-between gap-4 font-display text-xl"><span>{card.low}</span><span className="text-right">{card.high}</span></div>
      {clue && <p className="mx-auto max-w-full rounded-2xl bg-lamp px-5 py-2.5 text-center font-display text-3xl text-ink wrap-anywhere">{clue}</p>}
      {done ? <Status big>{points === 4 ? 'Dead center! 4 points' : points ? `Close! ${points} points` : 'Way off'}</Status>
        : clue === null ? giving ? (
          <>
            <Status>Give a clue that sits where the red is. No numbers.</Status>
            <WordForm label="Your clue" look={lookOf(me)} send="Send" onSend={(w) => { feedback('tap'); act.word(me, w, 0, 'hold') }} />
          </>
        ) : <Status>{players[giver]} can see the target and is thinking of a clue</Status>
          : giving ? <Status>{players[other(giver)]} is turning the dial</Status> : (
            <div className="mx-auto grid w-full max-w-md gap-3">
              <input id="dial" type="range" min={0} max={100} value={value} aria-label={`From ${card.low} to ${card.high}`} onChange={(e) => setValue(Number(e.target.value))} className="h-12 w-full accent-lamp" />
              <Button silent look={lookOf(me)} onClick={() => act.finish({ kind: 'team', won: pointsFor(Math.abs(target - value)) > 0 }, { moves: [value] })}>Lock it in</Button>
            </div>
          )}
    </>
  )
}
