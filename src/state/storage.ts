import { freshRoom, type RoomState } from './room'

const KEY = 'game-room'

/** Storage can be missing or blocked (private tabs), so the app must work without it. */
export function loadRoom(): RoomState {
  const fresh = freshRoom()
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return saved?.version === fresh.version ? { ...fresh, ...saved } : fresh
  } catch {
    return fresh
  }
}

export function saveRoom(room: RoomState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(room))
  } catch {
    // Playing on without saving is fine.
  }
}
