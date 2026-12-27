import { Flame, Hand, Shuffle, Split, Timer, VenetianMask, Zap, type LucideIcon } from 'lucide-react'
import type { TableId } from '../engine/types'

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
  'this-or-that': { name: 'This or That', hint: 'Pick a side, fast', icon: Split, color: '#f47a62', pattern: 'pat-split' },
  'more-likely': { name: "Who's More Likely", hint: 'Point fingers, keep score', icon: Hand, color: '#f3a7c2', pattern: 'pat-dots' },
  'five-second': { name: '5-Second Rule', hint: 'Name three before the bell', icon: Timer, color: '#ffcf6e', pattern: 'pat-rings' },
  'two-truths': { name: 'Two Truths and a Lie', hint: 'Interrogate, then guess', icon: VenetianMask, color: '#9dbcf5', pattern: 'pat-diamonds' },
  'hot-takes': { name: 'Hot Takes', hint: 'Defend it for 15 seconds', icon: Flame, color: '#ff9d57', pattern: 'pat-waves' },
  'word-lightning': { name: 'Word Lightning', hint: 'Say a word, pass, repeat', icon: Zap, color: '#7fd8c4', pattern: 'pat-zig' },
}
