import type { Side } from '../engine/types'
import { freshPlay, freshRoom, freshStats, freshWorld, type RoomState, type World } from './room'

/** What this phone knows about itself. Never sent to the other one. */
export type Session =
  | { mode: 'one-phone' }
  /** Seat 0 made the room and keeps its state. Seat 1 joined. */
  | { mode: 'live'; seat: Side; code: string }

/** The room plus the bookkeeping that keeps two phones in step. */
export interface Snapshot {
  room: RoomState
  /** Changes when the host starts a new room, so old numbers are not compared with new ones. */
  epoch: string
  rev: number
  /** The last action applied from each guest, so a resend is never applied twice. */
  acks: Record<string, number>
}

export interface Saved { session: Session; snapshot: Snapshot }

const KEY = 'game-room'
const SEEN = 'game-room-seen'
const WORLD = 'game-room-town'
const SOUND = 'game-room-sound'

/** Cards played before there was a town were all from the stage and the lounge. */
function oldTown(cards: number): World {
  const world = freshWorld(cards)
  return { ...world, places: { ...world.places, stage: Math.ceil(cards / 2), lounge: Math.floor(cards / 2) } }
}

/** Storage can be missing or blocked (private tabs), so the app must work without it. */
export function loadSaved(): Saved | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    const room = saved?.snapshot?.room
    if (!saved?.session || !(room?.version >= 2)) return null
    // Rooms from before a new game was added keep their scores and get the missing parts.
    const version = freshRoom().version
    if (room.version !== version) saved.snapshot.room = {
      ...room, version, screen: 'lobby', play: freshPlay(), stats: { ...freshStats(), ...room.stats },
      twoPhones: saved.session.mode === 'live', world: room.world ?? oldTown(room.stats?.cards ?? 0),
    }
    return saved
  } catch {
    return null
  }
}

export function save(value: Saved | null) {
  try {
    if (value) localStorage.setItem(KEY, JSON.stringify(value))
    else localStorage.removeItem(KEY)
  } catch {
    // Playing on without saving is fine.
  }
}

/** The town is kept on its own, so it survives leaving a room. */
export function loadWorld(): World {
  try {
    const saved = JSON.parse(localStorage.getItem(WORLD) ?? 'null')
    const fresh = freshWorld()
    return saved?.places ? { ...fresh, ...saved, places: { ...fresh.places, ...saved.places } } : fresh
  } catch {
    return freshWorld()
  }
}
export function saveWorld(world: World) {
  try { localStorage.setItem(WORLD, JSON.stringify(world)) } catch { /* same as above */ }
}

/** How many souvenirs this phone has already been told about. null = never looked. */
export function loadSeen(): number | null {
  try { const n = localStorage.getItem(SEEN); return n === null ? null : Number(n) } catch { return null }
}
export function saveSeen(count: number) {
  try { localStorage.setItem(SEEN, String(count)) } catch { /* same as above */ }
}

export function loadSound() {
  try { return localStorage.getItem(SOUND) !== 'off' } catch { return true }
}
export function saveSound(on: boolean) {
  try { localStorage.setItem(SOUND, on ? 'on' : 'off') } catch { /* same as above */ }
}
