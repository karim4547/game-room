import { ArrowLeft } from 'lucide-react'
import { CardBack } from '../components/FlipCard'
import { IconButton } from '../components/ui'
import { GAMES } from '../data/games'
import { NEEDS_TWO_PHONES, PLACES, type PlaceId } from '../data/places'
import { feedback } from '../lib/feedback'
import { useRoom } from '../state/useRoom'
import { Building, Walker } from './Buildings'

export function PlaceView({ place, onLeave }: { place: PlaceId; onLeave: () => void }) {
  const { room, me, link, send } = useRoom()
  const { name, about, games } = PLACES.find((p) => p.id === place)!
  const them = me === null ? null : me ? 0 : 1
  const theirPlace = them === null ? null : PLACES.find((p) => p.id === room.world.at[them])!

  return (
    <main className="mx-auto min-h-dvh max-w-4xl pb-28">
      <header className="flex items-center gap-1 px-2 pt-[max(.5rem,env(safe-area-inset-top))]">
        <IconButton label="Back to town" onClick={onLeave}><ArrowLeft /></IconButton>
        <span className="font-bold">Town</span>
      </header>
      <div className="flex items-end gap-4 px-5">
        <Building place={place} lights={room.world.places[place]} className="w-36 shrink-0 sm:w-48" />
        <div className="min-w-0 pb-2">
          <h1 className="font-display text-3xl leading-tight">{name}</h1>
          <p className="mt-1 leading-snug text-haze">{about}</p>
        </div>
      </div>
      {them !== null && link === 'together' && theirPlace && (
        <p className="mx-4 mt-3 flex items-center gap-3 rounded-2xl bg-velvet px-4 py-2 font-semibold">
          <Walker side={them} className="h-9 shrink-0" />
          <span className="min-w-0">{theirPlace.id === place ? `${room.players[them]} is here with you` : `${room.players[them]} is at ${theirPlace.name}`}</span>
        </p>
      )}
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 px-4 pt-6 sm:grid-cols-3">
        {games.map((id) => {
          const locked = me === null && NEEDS_TWO_PHONES.includes(id)
          return (
            <button key={id} type="button" disabled={locked} onClick={() => { feedback('tap'); send({ type: 'open', table: id }) }} className={`group flex flex-col text-left transition-transform active:scale-95 disabled:active:scale-100 ${locked ? 'opacity-50' : ''}`}>
              <CardBack game={id} iconSize={28} className="h-32 w-full transition-transform group-enabled:group-hover:-translate-y-1 group-enabled:group-hover:-rotate-1" />
              <span className="mt-2.5 px-1 font-display text-xl leading-tight">{GAMES[id].name}</span>
              <span className="px-1 leading-snug text-haze">{locked ? 'Needs two phones' : GAMES[id].hint}</span>
            </button>
          )
        })}
      </div>
    </main>
  )
}
