import { useState } from 'react'
import { Button } from '../components/ui'
import { useOnDone } from '../hooks/useOnDone'
import { celebrate, feedback } from '../lib/feedback'
import { Status } from './duel'
import { lookOf, other, type GameProps } from './types'
import type { Side } from '../engine/types'

const LENGTH = 8

export function Story({ card, turn: first, me, play, players, act }: GameProps<'story'>) {
  const { lines, done } = play
  const [text, setText] = useState('')
  const writer = (lines.length % 2 ? other(first) : first) as Side
  const mine = me === null || me === writer
  const ready = text.trim() !== ''
  const last = lines.length === LENGTH - 1
  useOnDone(done, () => { feedback('good'); celebrate() })

  const add = () => {
    if (!ready) return
    const line = text.trim()
    setText('')
    if (last) return act.finish({ kind: 'shared' }, { lines: [...lines, line] })
    feedback('tap')
    act.line(lines.length, line)
  }

  if (done) return (
    <div className="mx-auto grid w-full max-w-md gap-4 rounded-3xl bg-paper p-6 text-ink">
      <p className="font-display text-2xl leading-tight">{card.text}</p>
      {lines.map((line, i) => (
        <p key={i} className="flex gap-3 text-lg leading-snug wrap-anywhere"><span aria-label={players[(i % 2 ? other(first) : first)]} className={`mt-1.5 size-3.5 shrink-0 rounded-full ${(i % 2 ? other(first) : first) ? 'bg-p2' : 'bg-p1'}`} /><span className="min-w-0">{line}</span></p>
      ))}
      <p className="font-display text-xl">The end.</p>
    </div>
  )
  return (
    <>
      <Status>Line {lines.length + 1} of {LENGTH}</Status>
      <div className="mx-auto grid min-h-40 w-full max-w-md place-items-center rounded-3xl bg-paper p-6 text-center text-ink">
        <div className="min-w-0">
          {lines.length > 1 && <p className="mb-2 font-semibold">...</p>}
          <p className="font-display text-2xl leading-tight wrap-anywhere">{mine || lines.length === 0 ? (lines.at(-1) ?? card.text) : 'Something is happening in the story'}</p>
        </div>
      </div>
      {mine ? (
        <form className="mx-auto grid w-full max-w-md gap-2" onSubmit={(e) => { e.preventDefault(); add() }}>
          <textarea id="line" aria-label="What happens next?" placeholder={last ? 'How does it end?' : `${me === null ? `${players[writer]}, what` : 'What'} happens next?`} value={text} maxLength={140} rows={3} onChange={(e) => setText(e.target.value)} className="w-full resize-none rounded-2xl bg-paper p-4 text-lg text-ink placeholder:text-ink/60" />
          <Button type="submit" silent look={lookOf(writer)} disabled={!ready}>{last ? 'End the story' : 'Pass it on'}</Button>
        </form>
      ) : <Status>{players[writer]} is writing</Status>}
    </>
  )
}
