import { motion } from 'framer-motion'
import { PromptCard } from '../components/FlipCard'
import { Ring } from '../components/Ring'
import { Button } from '../components/ui'
import { useCountdown } from '../hooks/useCountdown'
import { feedback } from '../lib/feedback'
import { useOnDone } from '../hooks/useOnDone'
import { now as clock } from '../lib/clock'
import { GRACE, other, type GameProps } from './types'
import type { Side } from '../engine/types'

const LIMIT = 3000

export function WordLightning({ card, turn, me, play, players, settings, act }: GameProps<'word-lightning'>) {
  const { rally, startedAt, done } = play
  const now = ((turn + rally) % 2) as Side
  const myGo = me === null || me === now
  const slip = () => act.finish({ kind: 'word', slipped: now, rally })
  const timer = done || !settings.wordTimer ? null : startedAt
  // The phone whose go it is calls time. The other one only steps in if that never arrives.
  const left = useCountdown(timer, LIMIT, () => { if (myGo) slip() })
  useCountdown(myGo ? null : timer, LIMIT + GRACE, slip)
  useOnDone(done, () => feedback('bad'))
  const passes = `${rally} ${rally === 1 ? 'word' : 'words'}`

  return (
    <>
      {done && <motion.div aria-hidden className="pointer-events-none fixed inset-0 z-40 bg-alarm" initial={{ opacity: 0.85 }} animate={{ opacity: 0 }} transition={{ duration: 0.7 }} />}
      <PromptCard game="word-lightning" note={`${players[turn]} goes first`}>{card.text}</PromptCard>
      {done ? (
        <div className="grid min-h-52 place-content-center text-center" aria-live="polite">
          <p className="font-display text-4xl">{players[now]} hesitated</p>
          <p className="mt-1 text-lg">You made it to {passes}.</p>
        </div>
      ) : (
        <div className="mx-auto grid w-full max-w-md gap-3">
          <button
            type="button"
            disabled={!myGo}
            onClick={() => {
              feedback('tap')
              // Live: a small head start for the time the tap takes to travel.
              act.update({ startedAt: clock() + (me === null ? 0 : 250), rally: startedAt === null ? rally : rally + 1 })
            }}
            className={`flex min-h-36 items-center justify-center gap-5 rounded-3xl p-4 text-ink transition-transform active:scale-[.98] ${now ? 'bg-p2' : 'bg-p1'}`}
          >
            {startedAt === null ? <span className="font-display text-3xl">{myGo ? (rally ? 'Keep going' : 'Start') : `${players[now]} starts`}</span> : (
              <>
                {settings.wordTimer && <span className="text-paper"><span className="grid rounded-full bg-ink p-1"><Ring left={left} total={LIMIT} size={84} /></span></span>}
                <span className="min-w-0 text-left">
                  <span className="block truncate font-display text-3xl">{me === null ? players[now] : myGo ? 'Your turn' : players[now]}</span>
                  <span className="text-lg font-bold">{myGo ? 'Say a word, then tap' : 'Your turn is next'}</span>
                </span>
              </>
            )}
          </button>
          <div className="flex items-center justify-between gap-3">
            <p className="text-lg font-bold">{passes} so far</p>
            <Button silent look="quiet" disabled={startedAt === null} onClick={slip}>{players[now]} hesitated</Button>
          </div>
          <span className="sr-only">Next up: {players[other(now)]}</span>
        </div>
      )}
    </>
  )
}
