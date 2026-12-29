import {
  BookHeart, Cat, CircleOff, Drum, Feather, Flame, Footprints, Gauge, Grid3x3, Hand, HandMetal, KeyRound, LayoutGrid, Lightbulb, ListOrdered,
  MessagesSquare, Paintbrush, Palette, Scale, Scissors, Shuffle, Sparkles, Split, Timer, Trash2, VenetianMask, Zap, type LucideIcon,
} from 'lucide-react'
import type { TableId } from '../engine/types'

export interface GameInfo {
  name: string
  hint: string
  /** The rules, for the help button. */
  how: string
  icon: LucideIcon
  /** Card-back color. Dark ink sits on top, so keep it light or mid-tone. */
  color: string
  /** Card-back pattern class from index.css. */
  pattern: string
}

export const GAMES: Record<TableId, GameInfo> = {
  mix: { name: 'Mix it up', hint: 'Every game in one shuffled deck', how: 'A different game on every card, from all over town.', icon: Shuffle, color: '#ffcf6e', pattern: 'pat-dots' },
  closer: { name: "Who's Closer?", hint: 'Guess the secret character', how: "One thinks of someone. The other gives two names and hears which is closer. Keep narrowing it down until you find them.", icon: Scale, color: '#f47a62', pattern: 'pat-rings' },
  'on-beat': { name: 'Say It on Beat', hint: 'Rhymes that keep speeding up', how: "Say each picture out loud as it lights up. Four rounds, each faster. The other player is the judge.", icon: Drum, color: '#ffcf6e', pattern: 'pat-zig' },
  'same-word': { name: 'Same Word', hint: 'Keep going until you both say it', how: "Both write any word. Then both look for a word that links the two. Repeat until you write the same one.", icon: MessagesSquare, color: '#7fd8c4', pattern: 'pat-dots' },
  'blind-ranking': { name: 'Blind Ranking', hint: "Rank it before you see what's next", how: "Five things come one at a time. Place each from 1 to 5 before you know what's next, then compare.", icon: ListOrdered, color: '#c8b0f0', pattern: 'pat-split' },
  'finger-down': { name: 'Put a Finger Down', hint: 'Five fingers. Be honest.', how: "Done it? Put a finger down. The first to lose all five is out.", icon: HandMetal, color: '#ff9d57', pattern: 'pat-diamonds' },
  'know-me': { name: 'Know Me?', hint: 'Guess what the other wrote', how: "One writes the real answer, the other guesses it. The one it's about decides if it counts.", icon: BookHeart, color: '#f3a7c2', pattern: 'pat-waves' },
  'one-goes': { name: 'One Has to Go', hint: 'Four things, lose one forever', how: "Four things, one disappears forever. Pick in secret and see if you agree.", icon: Trash2, color: '#9dbcf5', pattern: 'pat-zig' },
  'this-or-that': { name: 'This or That', hint: 'Pick a side, fast', how: "Pick a side in secret. You see both picks once you're both in.", icon: Split, color: '#f47a62', pattern: 'pat-split' },
  'more-likely': { name: "Who's More Likely", hint: 'Point fingers, keep score', how: "Vote for who fits the card best.", icon: Hand, color: '#f3a7c2', pattern: 'pat-dots' },
  'five-second': { name: '5-Second Rule', hint: 'Name three before the bell', how: "One reads, the other names three things before five seconds run out.", icon: Timer, color: '#ffcf6e', pattern: 'pat-rings' },
  'two-truths': { name: 'Two Truths and a Lie', hint: 'Interrogate, then guess', how: "Tell three things, one of them a lie. The other asks questions, then guesses the lie.", icon: VenetianMask, color: '#9dbcf5', pattern: 'pat-diamonds' },
  'hot-takes': { name: 'Hot Takes', hint: 'Defend it for 15 seconds', how: "One defends the statement for 15 seconds, like it or not. Then you both vote.", icon: Flame, color: '#ff9d57', pattern: 'pat-waves' },
  'word-lightning': { name: 'Word Lightning', hint: 'Say a word, pass, repeat', how: "Say a word linked to the last one, then tap to pass. Three seconds each.", icon: Zap, color: '#7fd8c4', pattern: 'pat-zig' },
  four: { name: "Four in a Row", hint: "Drop discs, block, win", how: "Take turns dropping a disc. Four in a line wins, in any direction.", icon: Grid3x3, color: '#f47a62', pattern: 'pat-dots' },
  vanish: { name: "Vanishing X and O", hint: "Your oldest mark disappears", how: "Three in a row wins, but you only keep three marks. Place a fourth and your oldest one vanishes.", icon: CircleOff, color: '#9dbcf5', pattern: 'pat-split' },
  memory: { name: "Memory Match", hint: "Find the pairs first", how: "Turn over two cards. A pair is yours and earns another go.", icon: LayoutGrid, color: '#7fd8c4', pattern: 'pat-diamonds' },
  reaction: { name: "Quick Draw", hint: "Wait for the light, then tap", how: "Tap the moment the lamp lights up. Too early loses the round. First to three wins.", icon: Lightbulb, color: '#ffcf6e', pattern: 'pat-rings' },
  rps: { name: "Rock Paper Scissors", hint: "First to three. No excuses.", how: "Pick in secret, reveal together. First to three wins.", icon: Scissors, color: '#f3a7c2', pattern: 'pat-zig' },
  cats: { name: "Hidden Cats", hint: "Hide yours, find theirs", how: "Hide three cats in your garden, then take turns searching each other's. A number tells you how many steps away the nearest cat is.", icon: Cat, color: '#ff9d57', pattern: 'pat-waves' },
  safe: { name: "Crack the Safe", hint: "One sees the locks, one has the manual", how: "One of you sees the safe, the other has its manual. Describe, explain, and open all three locks before the time or the three mistakes run out.", icon: KeyRound, color: '#ffcf6e', pattern: 'pat-diamonds' },
  maze: { name: "Dark Maze", hint: "One walks blind, one has the map", how: "One walks in the dark, the other sees the walls. Six bumps and you're lost.", icon: Footprints, color: '#c8b0f0', pattern: 'pat-split' },
  dial: { name: "On the Dial", hint: "Give a clue, land the needle", how: "One sees where the target is on the scale and gives a clue. The other turns the dial to match.", icon: Gauge, color: '#7fd8c4', pattern: 'pat-rings' },
  'draw-guess': { name: "Draw and Guess", hint: "Watch it appear, shout it out", how: "One draws the word, the other types guesses as it appears. 80 seconds.", icon: Paintbrush, color: '#f47a62', pattern: 'pat-waves' },
  'draw-same': { name: "Same Idea", hint: "Both draw it, then compare", how: "You both draw the same thing in secret for 60 seconds, then see them side by side.", icon: Palette, color: '#c8b0f0', pattern: 'pat-dots' },
  story: { name: "Pass the Story", hint: "One line each, half blind", how: "Take turns adding a line, seeing only the one before. Read the whole thing out at the end.", icon: Feather, color: '#9dbcf5', pattern: 'pat-zig' },
  stars: { name: "Under the Stars", hint: "Questions for late at night", how: "Answer honestly, typed or out loud. Answers show when you've both written one.", icon: Sparkles, color: '#f3a7c2', pattern: 'pat-dots' },
}
