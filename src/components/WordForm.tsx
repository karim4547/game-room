import { useState } from 'react'
import { Button } from './ui'

/** One short typed answer. */
export function WordForm({ label, look, send, long, onSend }: { label: string; long?: boolean; look: 'p1' | 'p2'; send: string; onSend: (word: string) => void }) {
  const [word, setWord] = useState('')
  const ready = word.trim() !== ''
  return (
    <form className="mx-auto grid w-full max-w-md grid-cols-[1fr_auto] gap-2" onSubmit={(e) => { e.preventDefault(); if (ready) onSend(word.trim()) }}>
      <input
        id="answer" aria-label={label} placeholder={label} value={word} maxLength={long ? 160 : 28} autoComplete="off" enterKeyHint="send"
        onChange={(e) => setWord(e.target.value)}
        className="h-14 w-full min-w-0 rounded-2xl bg-paper px-4 text-lg font-bold text-ink placeholder:font-medium placeholder:text-ink/60"
      />
      <Button type="submit" look={look} disabled={!ready}>{send}</Button>
    </form>
  )
}
