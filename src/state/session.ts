import type { Side } from '../engine/types'
import { freshPlay, freshRoom, freshStats, type RoomState } from './room'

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
const SOUND = 'game-room-sound'

/** Storage can be missing or blocked (private tabs), so the app must work without it. */
export function loadSaved(): Saved | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    const room = saved?.snapshot?.room
    if (!saved?.session || !(room?.version >= 2)) return null
    // Rooms from before a new game was added keep their scores and get the missing parts.
    const version = freshRoom().version
    if (room.version !== version) saved.snapshot.room = { ...room, version, play: freshPlay(), stats: { ...freshStats(), ...room.stats } }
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

export function loadSound() {
  try { return localStorage.getItem(SOUND) !== 'off' } catch { return true }
}
export function saveSound(on: boolean) {
  try { localStorage.setItem(SOUND, on ? 'on' : 'off') } catch { /* same as above */ }
}
