import { BookHeart, Drum, Flame, Hand, HandMetal, ListOrdered, MessagesSquare, Scale, Scissors, Shuffle, Split, Timer, VenetianMask, Zap, type LucideIcon } from 'lucide-react'
import type { GameId, TableId } from '../engine/types'

export interface GameInfo {
  name: string
  hint: string
  icon: LucideIcon
  /** Card-back color. Dark ink sits on top, so keep it light or mid-tone. */
  color: string
  /** Card-back pattern class from index.css. */
  pattern: string
}

export const GAMES: Record<TableId, GameInfo> = {
  mix: { name: 'Mix it up', hint: 'Every game in one shuffled deck', icon: Shuffle, color: '#ffcf6e', pattern: 'pat-dots' },
  closer: { name: "Who's Closer?", hint: 'Guess the secret character', icon: Scale, color: '#f47a62', pattern: 'pat-rings' },
  'on-beat': { name: 'Say It on Beat', hint: 'Rhymes that keep speeding up', icon: Drum, color: '#ffcf6e', pattern: 'pat-zig' },
  'same-word': { name: 'Same Word', hint: 'Keep going until you both say it', icon: MessagesSquare, color: '#7fd8c4', pattern: 'pat-dots' },
  'blind-ranking': { name: 'Blind Ranking', hint: "Rank it before you see what's next", icon: ListOrdered, color: '#c8b0f0', pattern: 'pat-split' },
  'finger-down': { name: 'Put a Finger Down', hint: 'Five fingers. Be honest.', icon: HandMetal, color: '#ff9d57', pattern: 'pat-diamonds' },
  'know-me': { name: 'Know Me?', hint: 'Guess what the other wrote', icon: BookHeart, color: '#f3a7c2', pattern: 'pat-waves' },
  'one-goes': { name: 'One Has to Go', hint: 'Four things, lose one forever', icon: Scissors, color: '#9dbcf5', pattern: 'pat-zig' },
  'this-or-that': { name: 'This or That', hint: 'Pick a side, fast', icon: Split, color: '#f47a62', pattern: 'pat-split' },
  'more-likely': { name: "Who's More Likely", hint: 'Point fingers, keep score', icon: Hand, color: '#f3a7c2', pattern: 'pat-dots' },
  'five-second': { name: '5-Second Rule', hint: 'Name three before the bell', icon: Timer, color: '#ffcf6e', pattern: 'pat-rings' },
  'two-truths': { name: 'Two Truths and a Lie', hint: 'Interrogate, then guess', icon: VenetianMask, color: '#9dbcf5', pattern: 'pat-diamonds' },
  'hot-takes': { name: 'Hot Takes', hint: 'Defend it for 15 seconds', icon: Flame, color: '#ff9d57', pattern: 'pat-waves' },
  'word-lightning': { name: 'Word Lightning', hint: 'Say a word, pass, repeat', icon: Zap, color: '#7fd8c4', pattern: 'pat-zig' },
}

export const LOBBY: { title: string; games: GameId[] }[] = [
  { title: 'As seen on TikTok', games: ['closer', 'on-beat', 'same-word', 'blind-ranking', 'finger-down', 'one-goes', 'know-me', 'five-second'] },
  { title: 'Party classics', games: ['this-or-that', 'more-likely', 'two-truths', 'hot-takes', 'word-lightning'] },
]
