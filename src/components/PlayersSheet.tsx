import { RefreshCw, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { randomCode } from '../engine/deck'
import { useRoom } from '../state/context'
import { Button, IconButton } from './ui'

export function PlayersSheet({ onClose }: { onClose: () => void }) {
  const { room, send } = useRoom()
  const ref = useRef<HTMLDialogElement>(null)
  const [names, setNames] = useState(room.ready ? room.players : (['', ''] as [string, string]))
  const [mode, setMode] = useState(room.mode)
  const [code, setCode] = useState(room.code)
  const codeOk = mode === 'one-phone' || code.length === 4

  useEffect(() => {
    const dialog = ref.current
    if (!dialog?.open) dialog?.showModal()
  }, [])

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!codeOk) return
    send({ type: 'setup', mode, code: codeOk && code.length === 4 ? code : room.code, players: [names[0].trim() || 'Player 1', names[1].trim() || 'Player 2'] })
    onClose()
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="players-title"
      onCancel={(e) => { e.preventDefault(); if (room.ready) onClose() }}
      className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-velvet p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-paper backdrop:bg-night/80 sm:rounded-3xl"
    >
      <form onSubmit={save} className="grid gap-5">
        <div className="flex items-center justify-between">
          <h2 id="players-title" className="font-display text-3xl">Who's playing?</h2>
          {room.ready && <IconButton label="Close" onClick={onClose}><X /></IconButton>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {([0, 1] as const).map((i) => (
            <label key={i} className="grid min-w-0 gap-1.5 font-semibold">
              {i === 0 ? 'First player' : 'Second player'}
              <input
                id={`player-${i + 1}`}
                value={names[i]}
                maxLength={12}
                autoComplete="off"
                placeholder={`Player ${i + 1}`}
                onChange={(e) => setNames(i === 0 ? [e.target.value, names[1]] : [names[0], e.target.value])}
                className={`h-13 w-full min-w-0 rounded-2xl px-4 text-lg font-bold text-ink placeholder:font-medium placeholder:text-ink/60 ${i === 0 ? 'bg-p1' : 'bg-p2'}`}
              />
            </label>
          ))}
        </div>

        <fieldset className="grid gap-2">
          <legend className="mb-2 font-semibold">How are you playing?</legend>
          {([
            ['one-phone', 'One phone', 'One of you reads the cards aloud and taps for both.'],
            ['two-phones', 'Two phones, same cards', 'You both see the same deck. Tap along together.'],
          ] as const).map(([id, title, text]) => (
            <label key={id} className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-4 has-focus-visible:border-paper ${mode === id ? 'border-lamp bg-night' : 'border-transparent bg-night/50'}`}>
              <input type="radio" name="mode" checked={mode === id} onChange={() => setMode(id)} className="mt-1 size-5 shrink-0 accent-lamp" />
              <span><b className="block text-lg leading-snug">{title}</b><span className="text-haze">{text}</span></span>
            </label>
          ))}
        </fieldset>

        {mode === 'two-phones' && (
          <div className="grid gap-2">
            <label htmlFor="room-code" className="font-semibold">Deck code</label>
            <div className="flex gap-2">
              <input
                id="room-code" value={code} maxLength={4} autoCapitalize="characters" autoComplete="off" spellCheck={false}
                onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
                className="h-14 w-full min-w-0 rounded-2xl bg-paper text-center font-display text-3xl tracking-[.2em] text-ink"
              />
              <Button look="quiet" onClick={() => setCode(randomCode())} aria-label="New code"><RefreshCw /></Button>
            </div>
            <p className="text-haze">Use the same code on both phones, with the names in the same order.</p>
          </div>
        )}

        <Button type="submit" disabled={!codeOk}>{room.ready ? 'Save' : 'Enter the game room'}</Button>
      </form>
    </dialog>
  )
}
