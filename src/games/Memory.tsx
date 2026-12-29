import { motion } from 'framer-motion'
import { CardBack } from '../components/FlipCard'
import { SYMBOLS } from '../components/symbols'
import { memoryBoard } from '../lib/boards'
import { useDuelEnd } from '../hooks/useGameEnd'
import { feedback } from '../lib/feedback'
import { Scoreboard, Status } from './duel'
import type { GameProps } from './types'

const COLORS = ['#9dbcf5', '#ffcf6e', '#f47a62', '#f3a7c2', '#c8b0f0', '#7fd8c4', '#ff9d57', '#c9d47a']

export function Memory({ turn: first, me, play, players, seed, act }: GameProps<'memory'>) {
  const { moves, done } = play
  const { faces, owner, turn, open, half, score } = memoryBoard(moves, first, seed)
  const winner = score[0] === score[1] ? null : score[0] > score[1] ? 0 : 1
  const mine = !done && (me === null || me === turn)
  useDuelEnd(done, winner, me)

  const turnOver = (card: number) => {
    if (!mine || owner[card] !== null || (half && open.includes(card))) return
    const next = [...moves, card]
    const after = memoryBoard(next, first, seed)
    feedback(after.owner[card] !== null ? 'good' : 'tap')
    if (!after.full) return act.move(moves.length, card)
    const [a, b] = after.score
    act.finish({ kind: 'duel', winner: a === b ? null : a > b ? 0 : 1 }, { moves: next })
  }

  return (
    <>
      <Scoreboard players={players} score={score} turn={done ? (winner ?? undefined) : turn} />
      <div className="mx-auto grid w-full max-w-88 grid-cols-4 gap-2.5">
        {faces.map((face, i) => {
          const up = owner[i] !== null || open.includes(i)
          const { icon: Icon, name } = SYMBOLS[face]
          return (
            <button key={i} type="button" disabled={!mine || owner[i] !== null} aria-label={up ? name : `Card ${i + 1}`} onClick={() => turnOver(i)} className="aspect-square perspective-distant">
              <motion.span className="relative block size-full transform-3d" initial={false} animate={{ rotateY: up ? 0 : 180 }} transition={{ duration: 0.28 }}>
                <span className={`face grid place-items-center rounded-2xl text-ink ${owner[i] === null ? '' : owner[i] ? 'ring-4 ring-p2' : 'ring-4 ring-p1'}`} style={{ background: COLORS[face] }}><Icon className="size-9" strokeWidth={2.5} aria-hidden /></span>
                <CardBack game="memory" iconSize={14} className="face !rounded-2xl !border-4 transform-[rotateY(180deg)]" />
              </motion.span>
            </button>
          )
        })}
      </div>
      <Status big={done}>{done ? (winner === null ? 'A perfect tie' : `${players[winner]} wins ${score[winner]} to ${score[winner ? 0 : 1]}`) : me === null ? `${players[turn]}'s go` : mine ? (half ? 'Now find its twin' : 'Your go. Turn over two.') : `${players[turn]} is looking`}</Status>
    </>
  )
}
