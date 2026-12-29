import { ArrowLeft, CircleHelp, Volume2, VolumeX, WifiOff } from 'lucide-react'
import { useState } from 'react'
import { HowTo } from '../components/HowTo'
import { Button, IconButton, Toggle } from '../components/ui'
import { GAMES } from '../data/games'
import { CATEGORIES } from '../data/packs'
import { deal } from '../engine/deck'
import type { GameId } from '../engine/types'
import { GameView } from '../games/GameView'
import { feedback } from '../lib/feedback'
import { useRoom } from '../state/useRoom'
import { cardKey, positionOf } from '../state/room'
import { RoundOver } from './RoundOver'

/** Games with no prompt, where another card is just another go. */
const ROUNDS = new Set<GameId>(['four', 'vanish', 'memory', 'reaction', 'rps', 'cats', 'safe', 'maze'])

export function Table({ sound, onSound }: { sound: boolean; onSound: () => void }) {
  const { room, me, link, send } = useRoom()
  const { table, category, code, settings, play } = room
  const position = positionOf(room)
  const dealt = deal(code, table, category, position, room.twoPhones)
  const game = dealt?.card.game
  const setting = (key: keyof typeof settings) => (value: boolean) => send({ type: 'setting', key, value })
  const [help, setHelp] = useState(false)
  const Sound = sound ? Volume2 : VolumeX

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-felt">
      <header className="bg-night px-2 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-1">
          <IconButton label="Back to town" onClick={() => send({ type: 'go-lobby' })}><ArrowLeft /></IconButton>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-xl leading-tight">{GAMES[table === 'mix' && game ? game : table].name}</h1>
            <p className="truncate text-sm text-haze">{table === 'mix' && 'Mix it up, '}{table === 'mix' ? 'card' : 'Card'} {position + 1}{me !== null && `, room ${code}`}</p>
          </div>
          <IconButton label="How to play" onClick={() => setHelp(true)}><CircleHelp /></IconButton>
          <IconButton label={sound ? 'Turn sound off' : 'Turn sound on'} onClick={onSound}><Sound /></IconButton>
        </div>
      </header>
      {me !== null && link !== 'together' && (
        <p role="status" className="flex items-center justify-center gap-2 bg-paper px-4 py-2 font-bold text-ink">
          <WifiOff size={18} className="shrink-0" aria-hidden />
          {link === 'connecting' ? 'Connecting...' : `${room.players[me ? 0 : 1]} isn't connected right now`}
        </p>
      )}

      {help && game && <HowTo game={game} onClose={() => setHelp(false)} />}

      {room.roundOver ? <RoundOver /> : (
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {CATEGORIES[table] && (
            <div role="group" aria-label="Category" className="-mx-4 flex shrink-0 gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:flex-wrap sm:justify-center">
              {[null, ...CATEGORIES[table]].map((c) => (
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
            <Button look={play.done ? 'lamp' : 'quiet'} className="flex-1" onClick={() => send({ type: 'step', on: cardKey(room), by: 1 })}>
              {play.done ? (table !== 'mix' && game && ROUNDS.has(game) ? 'Play again' : 'Next card') : 'Skip'}
            </Button>
          </div>
        </main>
      )}
    </div>
  )
}
