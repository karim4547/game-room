import type { GameId } from '../engine/types'

export type PlaceId = 'rooftop' | 'arcade' | 'stage' | 'vault' | 'attic' | 'lounge'

export interface Place {
  id: PlaceId
  name: string
  /** What you come here for. */
  about: string
  games: GameId[]
}

/** The town, from the top of the hill down. To move a game, move its id. */
export const PLACES: Place[] = [
  { id: 'rooftop', name: 'The Rooftop', about: 'Slow down and talk under the stars.', games: ['stars', 'know-me', 'two-truths'] },
  { id: 'arcade', name: 'The Arcade', about: 'Head to head. Someone has to lose.', games: ['four', 'reaction', 'vanish', 'rps', 'cats', 'memory'] },
  { id: 'stage', name: 'The Stage', about: 'The games all over TikTok.', games: ['closer', 'on-beat', 'blind-ranking', 'finger-down', 'one-goes', 'five-second'] },
  { id: 'vault', name: 'The Vault', about: 'Same team. Talk your way through it.', games: ['safe', 'maze', 'dial', 'same-word'] },
  { id: 'attic', name: 'The Art Attic', about: 'Make something together. Talent not needed.', games: ['draw-guess', 'draw-same', 'story'] },
  { id: 'lounge', name: 'The Card Lounge', about: 'Classic cards for a lazy night.', games: ['this-or-that', 'more-likely', 'hot-takes', 'word-lightning'] },
]

export const placeOf = (game: GameId) => PLACES.find((p) => p.games.includes(game))!.id

/** Games where each player must see something different, so one phone is not enough. */
export const NEEDS_TWO_PHONES: GameId[] = ['rps', 'cats', 'safe', 'maze', 'dial', 'draw-guess', 'draw-same']

/** Things that turn up in town as you finish cards. */
export const SOUVENIRS = [
  { at: 5, name: 'A string of lights', place: 'lounge' },
  { at: 12, name: 'A stray cat', place: 'attic' },
  { at: 20, name: 'A fountain', place: 'stage' },
  { at: 32, name: 'A telescope', place: 'rooftop' },
  { at: 45, name: 'A food cart', place: 'arcade' },
  { at: 60, name: 'A big old tree', place: 'vault' },
  { at: 80, name: 'A hot air balloon', place: 'arcade' },
  { at: 100, name: 'Fireworks', place: 'rooftop' },
] as const satisfies { at: number; name: string; place: PlaceId }[]
