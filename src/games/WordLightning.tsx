import { motion } from 'framer-motion'
import { PromptCard } from '../components/FlipCard'
import { Ring } from '../components/Ring'
import { Button } from '../components/ui'
import { useCountdown } from '../hooks/useCountdown'
import { feedback } from '../lib/feedback'
import { other, type GameProps } from './types'
import type { Side } from '../engine/types'

const LIMIT = 3000

export function WordLightning({ card, turn, play, players, settings, send }: GameProps<'word-lightning'>) {
  const { rally, startedAt, done } = play
  const now = ((turn + rally) % 2) as Side
  const slip = () => {
    feedback('bad')
    send({ type: 'finish', score: { kind: 'word', slipped: now, rally } })
  }
  const left = useCountdown(done || !settings.wordTimer ? null : startedAt, LIMIT, slip)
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
            onClick={() => {
              feedback('tap')
              send({ type: 'play', play: { startedAt: Date.now(), rally: startedAt === null ? rally : rally + 1 } })
            }}
            className={`flex min-h-36 items-center justify-center gap-5 rounded-3xl p-4 text-ink transition-transform active:scale-[.98] ${now ? 'bg-p2' : 'bg-p1'}`}
          >
            {startedAt === null ? <span className="font-display text-3xl">{rally ? 'Keep going' : 'Start'}</span> : (
              <>
                {settings.wordTimer && <span className="text-paper"><span className="grid rounded-full bg-ink p-1"><Ring left={left} total={LIMIT} size={84} /></span></span>}
                <span className="min-w-0 text-left">
                  <span className="block truncate font-display text-3xl">{players[now]}</span>
                  <span className="text-lg font-bold">Say a word, then tap</span>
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
