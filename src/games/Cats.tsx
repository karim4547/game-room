import { Cat } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/ui'
import { CATS, GARDEN, searchGarden } from '../lib/boards'
import { useDuelEnd } from '../hooks/useGameEnd'
import { feedback } from '../lib/feedback'
import { Scoreboard, Status } from './duel'
import { lookOf, other, type GameProps } from './types'
import type { Side } from '../engine/types'

const read = (text: string | null) => (text ? text.split(',').map(Number) : [])

export function Cats({ turn: first, me, play, players, act }: GameProps<'cats'>) {
  const { words, moves, done } = play
  const [hiding, setHiding] = useState<number[]>([])
  const ready = words[0] !== null && words[1] !== null
  const turn = (moves.length % 2 ? other(first) : first) as Side
  /** What each player has found in the other's garden. */
  const search = (by: Side) => searchGarden(read(words[other(by)]), moves.filter((_, i) => (i % 2 === 0) === (by === first)))
  const score: [number, number] = [search(0).found, search(1).found]
  const winner = score[0] >= CATS ? 0 : score[1] >= CATS ? 1 : null
  useDuelEnd(done, winner, me)
  if (me === null) return null

  const cell = 'grid aspect-square min-w-0 place-items-center rounded-xl font-display text-2xl'
  const board = 'mx-auto grid w-full max-w-88 grid-cols-5 gap-2'

  if (words[me] === null) {
    return (
      <>
        <Status big>Hide {CATS} cats in your garden</Status>
        <div className={board}>
          {Array.from({ length: GARDEN * GARDEN }, (_, i) => (
            <button key={i} type="button" aria-label={`Spot ${i + 1}`} aria-pressed={hiding.includes(i)} className={`${cell} text-ink ${hiding.includes(i) ? 'bg-lamp' : 'bg-[#2f7a4f]'}`}
              onClick={() => { feedback('tap'); setHiding(hiding.includes(i) ? hiding.filter((x) => x !== i) : hiding.length < CATS ? [...hiding, i] : hiding) }}>
              {hiding.includes(i) && <Cat aria-hidden />}
            </button>
          ))}
        </div>
        <Button className="mx-auto w-full max-w-88" silent look={lookOf(me)} disabled={hiding.length < CATS} onClick={() => { feedback('tap'); act.word(me, hiding.join(), 0, 'hold') }}>{hiding.length < CATS ? `${CATS - hiding.length} more to hide` : 'They are hidden'}</Button>
      </>
    )
  }
  if (!ready) return <Status big>Waiting for {players[other(me)]} to hide theirs</Status>

  const mine = search(me)
  const theirs = search(other(me))
  const myCats = read(words[me])
  const look = (spot: number) => {
    if (done || turn !== me || mine.signs.has(spot)) return
    const next = [...moves, spot]
    const cats = read(words[other(me)])
    const hit = cats.includes(spot)
    feedback(hit ? 'good' : 'tap')
    if (hit && mine.found + 1 === CATS) act.finish({ kind: 'duel', winner: me }, { moves: next })
    else act.move(moves.length, spot)
  }

  return (
    <>
      <Scoreboard players={players} score={score} turn={done ? winner : turn} />
      <p className="text-center font-bold">{players[other(me)]}'s garden</p>
      <div className={board}>
        {Array.from({ length: GARDEN * GARDEN }, (_, i) => {
          const sign = mine.signs.get(i)
          const missed = done && sign === undefined && read(words[other(me)]).includes(i)
          return (
            <button key={i} type="button" disabled={done || turn !== me || sign !== undefined} aria-label={sign === undefined ? `Search spot ${i + 1}` : sign === 'cat' ? 'Cat found' : `${sign} steps from a cat`} onClick={() => look(i)}
              className={`${cell} ${sign === 'cat' ? 'bg-lamp text-ink' : sign !== undefined ? 'bg-rail text-paper' : 'bg-[#2f7a4f] text-paper'} ${sign === undefined && turn !== me && !done ? 'opacity-70' : ''}`}>
              {sign === 'cat' || missed ? <Cat aria-hidden /> : sign}
            </button>
          )
        })}
      </div>
      <Status big={done}>{done && winner !== null ? `${players[winner]} found them all` : turn === me ? 'Your go. Numbers are steps to the nearest cat.' : `${players[turn]} is searching yours`}</Status>
      <div className="mx-auto flex items-center gap-3">
        <div className="grid grid-cols-5 gap-1">
          {Array.from({ length: GARDEN * GARDEN }, (_, i) => (
            <span key={i} className={`grid size-5 place-items-center rounded ${theirs.signs.get(i) === 'cat' ? 'bg-alarm' : myCats.includes(i) ? 'bg-lamp' : theirs.signs.has(i) ? 'bg-rail' : 'bg-[#2f7a4f]'}`} />
          ))}
        </div>
        <p className="max-w-36 font-semibold">Your garden. {CATS - theirs.found} of {CATS} still hidden.</p>
      </div>
    </>
  )
}
