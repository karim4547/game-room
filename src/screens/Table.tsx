import { ArrowLeft, ChevronLeft, Volume2, VolumeX } from 'lucide-react'
import { Button, IconButton, Toggle } from '../components/ui'
import { GAMES } from '../data/games'
import { MORE_LIKELY_CATEGORIES } from '../data/packs'
import { deal } from '../engine/deck'
import { GameView } from '../games/GameView'
import { feedback } from '../lib/feedback'
import { useRoom } from '../state/context'
import { positionOf } from '../state/room'
import { RoundOver } from './RoundOver'

export function Table() {
  const { room, send } = useRoom()
  const { table, category, code, settings, play } = room
  const position = positionOf(room)
  const dealt = deal(code, table, category, position)
  const game = dealt?.card.game
  const setting = (key: keyof typeof settings) => (value: boolean) => send({ type: 'setting', key, value })
  const Sound = settings.sound ? Volume2 : VolumeX

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-felt">
      <header className="bg-night px-2 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-1">
          <IconButton label="Back to lobby" onClick={() => send({ type: 'go', screen: 'lobby' })}><ArrowLeft /></IconButton>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-xl leading-tight">{GAMES[table === 'mix' && game ? game : table].name}</h1>
            <p className="truncate text-sm text-haze">{table === 'mix' && 'Mix it up, '}{table === 'mix' ? 'card' : 'Card'} {position + 1}{room.mode === 'two-phones' && `, code ${code}`}</p>
          </div>
          <IconButton label={settings.sound ? 'Turn sound off' : 'Turn sound on'} onClick={() => setting('sound')(!settings.sound)}><Sound /></IconButton>
        </div>
      </header>

      {room.roundOver ? <RoundOver /> : (
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {table === 'more-likely' && (
            <div role="group" aria-label="Category" className="-mx-4 flex shrink-0 gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:justify-center">
              {[null, ...MORE_LIKELY_CATEGORIES].map((c) => (
                <button key={c ?? 'all'} type="button" aria-pressed={category === c} onClick={() => { feedback('tap'); send({ type: 'category', category: c }) }} className={`min-h-11 shrink-0 rounded-xl px-4 font-bold ${category === c ? 'bg-paper text-ink' : 'bg-rail'}`}>
                  {c ?? 'All'}
                </button>
              ))}
            </div>
          )}
          {game === 'this-or-that' && <Toggle on={settings.rapid} onChange={setting('rapid')}>2-second timer</Toggle>}
          {game === 'word-lightning' && <Toggle on={settings.wordTimer} onChange={setting('wordTimer')}>3-second turns</Toggle>}

          {dealt ? (
            <div key={dealt.key} className="flex flex-1 flex-col justify-center gap-4"><GameView dealt={dealt} /></div>
          ) : (
            <p className="m-auto max-w-xs text-center text-lg">This deck has no cards yet. Add some to its file in src/data.</p>
          )}

          <div className="mx-auto flex w-full max-w-md gap-3">
            {room.mode === 'two-phones' && position > 0 && (
              <Button look="quiet" aria-label="Back one card" onClick={() => send({ type: 'step', from: position, by: -1 })}><ChevronLeft /></Button>
            )}
            <Button look={play.done ? 'lamp' : 'quiet'} className="flex-1" onClick={() => send({ type: 'step', from: position, by: 1 })}>
              {play.done ? 'Next card' : 'Skip this card'}
            </Button>
          </div>
        </main>
      )}
    </div>
  )
}
