import { Check, X } from 'lucide-react'
import { PromptCard } from '../components/FlipCard'
import { Button } from '../components/ui'
import { WordForm } from '../components/WordForm'
import { useOnDone } from '../hooks/useOnDone'
import { celebrate, feedback } from '../lib/feedback'
import { lookOf, other, SIDES, type GameProps } from './types'

export function KnowMe({ card, turn: subject, me, play, players, act }: GameProps<'know-me'>) {
  const guesser = other(subject)
  const { words, done, outcome } = play
  const shown = done || (words[0] !== null && words[1] !== null)
  const right = outcome === 'right'

  useOnDone(done, () => {
    feedback(right ? 'good' : 'bad')
    if (right) celebrate()
  })
  const judge = (yes: boolean) => act.finish({ kind: 'known', guesser, right: yes }, { outcome: yes ? 'right' : 'wrong' })

  return (
    <>
      <p className="text-center text-xl font-bold">{me === subject ? 'About you' : `About ${players[subject]}`}</p>
      <PromptCard game="know-me" compact={me !== null} note={me === subject ? `${players[guesser]} is guessing your answer` : me === guesser ? `Guess what ${players[subject]} will write` : `${players[guesser]} guesses, ${players[subject]} says if it's right`}>{card.text}</PromptCard>

      {me !== null && (shown ? (
        <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-3">
          {SIDES.map((s) => (
            <div key={s} className={`grid min-h-28 min-w-0 content-between gap-2 rounded-3xl p-4 text-ink ${s ? 'bg-p2' : 'bg-p1'}`}>
              <span className="truncate font-semibold">{s === subject ? `${players[s]}'s answer` : `${players[s]}'s guess`}</span>
              <span className="font-display text-2xl leading-tight wrap-anywhere">{words[s] ?? '-'}</span>
            </div>
          ))}
        </div>
      ) : words[me] === null ? (
        <WordForm label={me === subject ? 'Your real answer' : 'Your guess'} look={lookOf(me)} send="Lock in" onSend={(w) => { feedback('tap'); act.word(me, w, 0, 'hold') }} />
      ) : (
        <p className="grid min-h-14 place-items-center text-center text-lg font-bold">Locked in. Waiting for {players[other(me)]}</p>
      ))}

      <div className="grid min-h-16 place-items-center text-center" aria-live="polite">
        {done ? <p className="font-display text-3xl">{right ? `${players[guesser]} knows ${players[subject]}` : 'Not even close'}</p>
          : me === null || (shown && me === subject) ? (
            <div className="grid w-full max-w-md grid-cols-2 gap-3">
              <Button silent look="quiet" onClick={() => judge(false)}><X aria-hidden /> Nope</Button>
              <Button silent look={lookOf(guesser)} onClick={() => judge(true)}><Check aria-hidden /> That's right</Button>
            </div>
          ) : shown && <p className="text-lg font-bold">{players[subject]} decides if it counts</p>}
      </div>
    </>
  )
}
