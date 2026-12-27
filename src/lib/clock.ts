/*
 * Two phones rarely agree on the time, and a 2-second timer notices.
 * The guest measures how far it is from the host, and both use the host's clock.
 */
let offset = 0
let bestTrip = Infinity

export const now = () => Date.now() + offset

export function resetClock() {
  offset = 0
  bestTrip = Infinity
}

/** `sentAt`: our time when we asked. `theirs`: the host's time when it answered. */
export function learnClock(sentAt: number, theirs: number) {
  const trip = Date.now() - sentAt
  if (trip < 0 || trip > bestTrip) return
  bestTrip = trip
  offset = theirs - (sentAt + trip / 2)
}
