import { Pencil } from 'lucide-react'
import { RoomPanel } from '../components/RoomPanel'
import { TableScene } from '../components/TableScene'
import { CardBack } from '../components/FlipCard'
import { GAMES, LOBBY } from '../data/games'
import type { TableId } from '../engine/types'
import { feedback } from '../lib/feedback'
import { useRoom } from '../state/useRoom'

export function Lobby({ onEditPlayers }: { onEditPlayers: () => void }) {
  const { room, me, send } = useRoom()
  const open = (table: TableId) => { feedback('tap'); send({ type: 'open', table }) }

  return (
    <main className="flex min-h-dvh flex-col overflow-x-clip">
      <header className="z-10 mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <h1 className="shrink-0 font-display text-xl leading-none whitespace-nowrap min-[380px]:text-2xl">Game Room</h1>
        <button type="button" onClick={onEditPlayers} aria-label={`Edit players: ${room.players.join(' and ')}`} className="flex min-h-11 min-w-0 items-center gap-1.5 font-bold text-ink">
          <span className="truncate rounded-lg bg-p1 px-2.5 py-1">{room.players[0]}</span>
          <span className="truncate rounded-lg bg-p2 px-2.5 py-1">{room.players[1]}</span>
          <Pencil size={18} className="ml-1 shrink-0 text-paper" aria-hidden />
        </button>
      </header>

      <div className="relative">
        <div className="absolute inset-x-[-20%] top-52 bottom-0 rounded-t-[50%] border-t-[12px] border-[#8a4a3a] bg-felt" />
        <div className="relative mx-auto max-w-xl"><TableScene onOpen={() => open('mix')} /></div>
      </div>

      <section aria-label="Games" className="flex-1 bg-felt pt-7 pb-28">
        {me !== null && <div className="mx-auto mb-7 max-w-md px-4"><RoomPanel /></div>}
        {LOBBY.map(({ title, games }) => (
          <div key={title} className="mx-auto mb-9 max-w-4xl px-4">
            <h2 className="mb-3 px-1 font-display text-2xl text-lamp">{title}</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
              {games.map((id) => (
                <button key={id} type="button" onClick={() => open(id)} className="group flex flex-col text-left transition-transform active:scale-95">
                  <CardBack game={id} iconSize={26} className="h-28 w-full transition-transform group-hover:-translate-y-1 group-hover:-rotate-1" />
                  <span className="mt-2.5 px-1 font-display text-xl leading-tight">{GAMES[id].name}</span>
                  <span className="px-1 leading-snug">{GAMES[id].hint}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>
    </main>
  )
}
