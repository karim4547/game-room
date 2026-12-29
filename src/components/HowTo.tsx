import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { GAMES } from '../data/games'
import type { GameId } from '../engine/types'
import { Button, IconButton } from './ui'

export function HowTo({ game, onClose }: { game: GameId; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal() }, [])
  return (
    <dialog ref={ref} aria-labelledby="how-title" onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === e.currentTarget) onClose() }} className="w-full max-w-md rounded-t-3xl bg-velvet text-paper backdrop:bg-night/80 sm:rounded-3xl">
      <div className="grid gap-4 p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between gap-3"><h2 id="how-title" className="font-display text-3xl leading-tight">{GAMES[game].name}</h2><IconButton label="Close" onClick={onClose}><X /></IconButton></div>
        <p className="text-lg leading-relaxed">{GAMES[game].how}</p>
        <Button onClick={onClose}>Got it</Button>
      </div>
    </dialog>
  )
}
