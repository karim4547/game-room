import { Canvas } from '../components/Canvas'
import { Easel } from '../components/Easel'
import { Button } from '../components/ui'
import { WordForm } from '../components/WordForm'
import { useCountdown } from '../hooks/useCountdown'
import { now } from '../lib/clock'
import { useTeamEnd } from '../hooks/useGameEnd'
import { feedback } from '../lib/feedback'
import { sameWord } from '../lib/text'
import { Status } from './duel'
import { GRACE, lookOf, other, type GameProps } from './types'

const LIMIT = 80_000

export function DrawGuess({ card, turn: artist, me, play, players, act }: GameProps<'draw-guess'>) {
  const { ink, lines: guesses, startedAt, done, outcome } = play
  const drawing = me === artist
  const won = outcome === 'got-it'
  useTeamEnd(done, won)

  const lose = () => act.finish({ kind: 'team', won: false }, { outcome: 'late' })
  const left = useCountdown(done ? null : startedAt, LIMIT, () => { if (drawing) lose() })
  useCountdown(done || drawing ? null : startedAt, LIMIT + GRACE, lose)
  if (me === null) return null

  const guess = (text: string) => {
    if (sameWord(text, card.text)) return act.finish({ kind: 'team', won: true }, { lines: [...guesses, text], outcome: 'got-it' })
    feedback('bad')
    act.line(guesses.length, text)
  }

  if (startedAt === null) return drawing ? (
    <>
      <Status>Your word. Don't say it out loud.</Status>
      <p className="mx-auto rounded-3xl bg-paper px-8 py-10 text-center font-display text-5xl text-ink">{card.text}</p>
      <Status>No letters, no numbers.</Status>
      <Button className="mx-auto w-full max-w-md" onClick={() => act.update({ startedAt: now() })}>Start drawing</Button>
    </>
  ) : <Status big>{players[artist]} is about to draw something</Status>

  const chips = guesses.slice(-4)
  return (
    <>
      <div className="mx-auto flex w-full max-w-md items-center justify-between gap-3">
        <p className="min-w-0 truncate font-display text-2xl" aria-live="polite">{done ? (won ? `Yes! ${card.text}` : `It was ${card.text}`) : drawing ? card.text : 'What is it?'}</p>
        <p role="timer" className="font-display text-2xl tabular-nums">{done ? '' : Math.ceil(left / 1000)}</p>
      </div>
      {drawing && !done
        ? <Easel strokes={ink[artist]} onInk={(step) => act.ink(artist, step)} label="Your drawing" />
        : <div className="mx-auto w-full max-w-[min(24rem,52dvh)]"><Canvas strokes={ink[artist]} label={`${players[artist]}'s drawing`} /></div>}
      {!done && !drawing && <WordForm key={guesses.length} label="Your guess" look={lookOf(me)} send="Guess" onSend={guess} />}
      <div className="flex min-h-9 flex-wrap justify-center gap-2" aria-live="polite">
        {chips.length ? chips.map((g, i) => <span key={`${guesses.length}-${i}`} className={`max-w-full truncate rounded-xl px-3 py-1 font-bold ${done && won && i === chips.length - 1 ? 'bg-lamp text-ink' : 'bg-rail'}`}>{g}</span>) : drawing && <span className="font-semibold">{players[other(artist)]}'s guesses show up here</span>}
      </div>
    </>
  )
}
