import { motion, useReducedMotion } from 'framer-motion'
import { Pencil, Shuffle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { RoomPanel } from '../components/RoomPanel'
import { PLACES, SOUVENIRS, type PlaceId } from '../data/places'
import type { Side } from '../engine/types'
import { celebrate, feedback } from '../lib/feedback'
import { loadSeen, saveSeen } from '../state/session'
import { useRoom } from '../state/useRoom'
import { Building, Walker } from './Buildings'
import { Souvenir } from './Souvenir'

/** The hills, from the sky down. Each one covers the bottom of the one before. */
const HILLS = ['#3a2148', '#2b2c5c', '#1f4263', '#1a5560', '#12605a', '#0f5049']
const HEIGHT = 310
/** Fixed places for the stars, so they don't jump around. */
const STARS = Array.from({ length: 80 }, (_, i) => [(i * 61.8) % 100, (i * 37.3) % 92, 1 + (i % 3) * 0.7])
  // Keep them off the words.
  .filter(([x, y]) => y < 14 || y > 82 || x < 3 || x > 97)

export function Town({ onEditPlayers, onEnter }: { onEditPlayers: () => void; onEnter: (place: PlaceId) => void }) {
  const { room, me, send } = useRoom()
  const { world, players } = room
  const still = useReducedMotion()
  const next = SOUVENIRS.find((s) => world.lights < s.at)
  const found = SOUVENIRS.filter((s) => world.lights >= s.at).length

  // Announce anything that arrived since this phone last looked.
  const [arrived] = useState(() => { const seen = loadSeen(); return seen !== null && found > seen ? SOUVENIRS[found - 1] : null })
  useEffect(() => {
    saveSeen(found)
    if (arrived) { feedback('good'); celebrate('big') }
  }, [found, arrived])

  const visit = (place: PlaceId) => {
    feedback('tap')
    const walkers: Side[] = me === null ? [0, 1] : [me]
    const far = world.at[walkers[0]] !== place
    if (far) walkers.forEach((side) => send({ type: 'walk', side, to: place }))
    // Long enough to see yourself set off.
    setTimeout(() => onEnter(place), far && !still ? 750 : 0)
  }

  return (
    <main className="overflow-x-clip">
      <div className="relative pb-16">
        <svg className="absolute inset-0 size-full" aria-hidden>
          {STARS.map(([x, y, r]) => <circle key={x} cx={`${x}%`} cy={`${y}%`} r={r} fill="#fff0d9" opacity=".8" />)}
        </svg>
        <header className="relative mx-auto flex w-full max-w-xl items-center justify-between gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <h1 className="shrink-0 font-display text-xl leading-none whitespace-nowrap min-[380px]:text-2xl">Game Room</h1>
          <button type="button" onClick={onEditPlayers} aria-label={`Edit players: ${players.join(' and ')}`} className="flex min-h-11 min-w-0 items-center gap-1.5 font-bold text-ink">
            <span className="truncate rounded-lg bg-p1 px-2.5 py-1">{players[0]}</span>
            <span className="truncate rounded-lg bg-p2 px-2.5 py-1">{players[1]}</span>
            <Pencil size={18} className="ml-1 shrink-0 text-paper" aria-hidden />
          </button>
        </header>
        <div className="relative mx-auto grid max-w-xl gap-4 px-4 pt-4">
          {me !== null && <RoomPanel />}
          <div className="flex items-center gap-4">
            <svg viewBox="0 0 80 80" className="size-20 shrink-0" aria-hidden><circle cx="40" cy="40" r="34" fill="#ffcf6e" /><circle cx="29" cy="31" r="6" fill="#e9b04f" /><circle cx="50" cy="48" r="8" fill="#e9b04f" /><circle cx="51" cy="25" r="4" fill="#e9b04f" /></svg>
            <div className="min-w-0">
              {arrived ? <p className="font-display text-2xl leading-tight text-lamp" role="status">New in town: {arrived.name.toLowerCase()}!</p>
                : <p className="font-display text-2xl leading-tight">{world.lights === 0 ? 'The town is still dark' : `${world.lights} ${world.lights === 1 ? 'light' : 'lights'} on in town`}</p>}
              <p className="mt-1 leading-snug text-haze">{next ? `Every card you finish lights a window. ${next.at - world.lights} more and something new turns up.` : 'You found everything. The town is yours.'}</p>
            </div>
          </div>
        </div>
      </div>

      {PLACES.map(({ id, name, about }, i) => {
        const left = i % 2 === 0
        const here = ([0, 1] as const).filter((s) => world.at[s] === id)
        return (
          <section key={id} aria-label={name} className="relative" style={{ height: HEIGHT, background: HILLS[i] }}>
            <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-full h-12 w-full translate-y-px" aria-hidden>
              <path d={left ? 'M0 24Q110 -14 230 22T400 30V60H0Z' : 'M0 34Q90 40 180 20T400 12V60H0Z'} fill={HILLS[i]} />
            </svg>
            <div className="relative mx-auto h-full max-w-xl">
              <svg viewBox="0 0 400 270" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
                <path d={`M200 ${i ? -40 : 10}C200 90 ${left ? 105 : 295} 110 ${left ? 105 : 295} 178S200 230 200 ${i === PLACES.length - 1 ? 250 : 300}`} fill="none" stroke="#fff0d9" strokeOpacity=".22" strokeWidth="16" strokeLinecap="round" strokeDasharray="2 24" vectorEffect="non-scaling-stroke" />
              </svg>
              <button type="button" onClick={() => visit(id)} className={`group absolute top-2 bottom-20 flex w-full items-center gap-3 px-4 text-left ${left ? '' : 'flex-row-reverse'}`}>
                <Building place={id} lights={world.places[id]} className="w-44 shrink-0 origin-bottom transition-transform group-hover:scale-103 group-active:scale-97" />
                <span className="min-w-0 pb-2">
                  <span className="block font-display text-2xl leading-tight">{name}</span>
                  <span className="mt-1 block leading-snug">{about}</span>
                </span>
              </button>
              {SOUVENIRS.map((s, n) => s.place === id && world.lights >= s.at && (
                <Souvenir key={n} index={n} className={`pointer-events-none absolute size-15 ${n > 5 ? `-top-9 ${left ? 'right-6' : 'left-6'}` : `bottom-14 ${left ? 'right-10' : 'left-10'}`}`} />
              ))}
              <div className={`pointer-events-none absolute bottom-12 flex gap-1 ${left ? 'left-16' : 'right-16'}`}>
                {here.map((side) => (
                  <motion.span key={side} layoutId={`walker-${side}`} transition={{ duration: 1.3, ease: 'easeInOut' }} className="grid justify-items-center">
                    <Walker side={side} className="h-13" />
                    <span className={`max-w-20 truncate rounded-md px-1.5 text-sm font-bold text-ink ${side ? 'bg-p2' : 'bg-p1'}`}>{players[side]}</span>
                  </motion.span>
                ))}
              </div>
            </div>
          </section>
        )
      })}
      <div className="h-44" style={{ background: HILLS[HILLS.length - 1] }} />

      <button type="button" onClick={() => { feedback('tap'); send({ type: 'open', table: 'mix' }) }} className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] left-1/2 z-20 flex min-h-14 -translate-x-1/2 items-center gap-2.5 rounded-full border-4 border-night bg-lamp px-6 font-display text-xl whitespace-nowrap text-ink transition-transform active:scale-95">
        <Shuffle size={22} strokeWidth={2.75} aria-hidden /> Mix it up
      </button>
    </main>
  )
}
