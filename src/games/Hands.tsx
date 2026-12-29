import { motion } from 'framer-motion'
import { FileText, Mountain, Scissors } from 'lucide-react'
import { countWins, HANDS, roundWinner } from '../lib/duel'
import { useDuelEnd } from '../hooks/useGameEnd'
import { feedback } from '../lib/feedback'
import { Scoreboard, Status } from './duel'
import { other, SIDES, type GameProps } from './types'

const ICONS = { rock: Mountain, paper: FileText, scissors: Scissors }
type Hand = keyof typeof ICONS

export function Hands({ me, play, players, act }: GameProps<'rps'>) {
  const { words, log, done } = play
  const score = countWins('rps', log)
  const winner = done ? (score[0] > score[1] ? 0 : 1) : null
  const last = log.at(-1)
  const lastWinner = last ? roundWinner('rps', last.a, last.b) : null
  useDuelEnd(done, winner, me)
  if (me === null) return null
  const mine = words[me]

  return (
    <>
      <Scoreboard players={players} score={score} />
      <div className="mx-auto grid min-h-44 w-full max-w-md grid-cols-2 gap-3" aria-live="polite">
        {last ? SIDES.map((s) => {
          const hand = (s ? last.b : last.a) as Hand
          const Icon = ICONS[hand]
          return (
            <motion.div key={`${log.length}-${s}`} initial={{ x: s ? 60 : -60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className={`grid place-content-center justify-items-center gap-2 rounded-3xl p-4 text-ink ${s ? 'bg-p2' : 'bg-p1'} ${lastWinner !== null && lastWinner !== s ? 'opacity-45' : ''}`}>
              <Icon className="size-16" strokeWidth={2} aria-hidden />
              <span className="font-display text-2xl capitalize">{hand}</span>
            </motion.div>
          )
        }) : <p className="col-span-2 grid place-items-center text-center font-display text-4xl leading-tight">Rock, paper, scissors...</p>}
      </div>
      <Status big={done}>{done && winner !== null ? `${players[winner]} wins` : mine ? `You picked ${mine}. Waiting for ${players[other(me)]}` : last ? (lastWinner === null ? 'Same hand! Again.' : `${players[lastWinner]} takes it. Again.`) : 'Pick your hand'}</Status>
      {!done && (
        <div className="mx-auto grid w-full max-w-md grid-cols-3 gap-3">
          {HANDS.map((hand) => {
            const Icon = ICONS[hand]
            return (
              <button key={hand} type="button" disabled={mine !== null} aria-pressed={mine === hand} onClick={() => { feedback('tap'); act.word(me, hand, log.length, 'rps') }} className={`grid min-h-28 place-content-center justify-items-center gap-1.5 rounded-3xl font-bold capitalize text-ink transition-transform active:scale-95 ${mine === hand ? 'bg-lamp' : 'bg-paper'} ${mine && mine !== hand ? 'opacity-45' : ''}`}>
                <Icon className="size-10" aria-hidden />{hand}
              </button>
            )
          })}
        </div>
      )}
    </>
  )
}
