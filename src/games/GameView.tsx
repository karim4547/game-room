import type { Dealt } from '../engine/types'
import { cardKey } from '../state/room'
import { useRoom } from '../state/useRoom'
import { BlindRanking } from './BlindRanking'
import { Cats } from './Cats'
import { Closer } from './Closer'
import { Dial } from './Dial'
import { DrawGuess } from './DrawGuess'
import { DrawSame } from './DrawSame'
import { FingerDown } from './FingerDown'
import { FiveSecond } from './FiveSecond'
import { Four } from './Four'
import { Hands } from './Hands'
import { HotTakes } from './HotTakes'
import { KnowMe } from './KnowMe'
import { Maze } from './Maze'
import { Memory } from './Memory'
import { MoreLikely } from './MoreLikely'
import { OnBeat } from './OnBeat'
import { OneGoes } from './OneGoes'
import { Reaction } from './Reaction'
import { SafeCracker } from './SafeCracker'
import { SameWord } from './SameWord'
import { Stars } from './Stars'
import { Story } from './Story'
import { ThisOrThat } from './ThisOrThat'
import { TwoTruths } from './TwoTruths'
import type { CardActions } from './types'
import { Vanish } from './Vanish'
import { WordLightning } from './WordLightning'

/** Picks the right game for the card. This is all Mix It Up needs to work. */
export function GameView({ dealt: { card, turn } }: { dealt: Dealt }) {
  const { room, me, send } = useRoom()
  const on = cardKey(room)
  const act: CardActions = {
    update: (play) => send({ type: 'play', on, play }),
    pick: (slot, value, rule, restartTimer) => send({ type: 'pick', on, slot, value, rule, restartTimer }),
    timeUp: (rule) => send({ type: 'time-up', on, rule }),
    word: (slot, value, round, mode) => send({ type: 'word', on, slot, value, round, mode }),
    move: (at, move) => send({ type: 'move', on, at, move }),
    line: (at, text) => send({ type: 'line', on, at, text }),
    ink: (side, step) => send({ type: 'ink', on, side, step }),
    place: (sides, item, rank) => send({ type: 'place', on, sides, item, rank }),
    finish: (score, play) => send({ type: 'finish', on, score, play }),
  }
  const props = { seed: on, turn, me, act, play: room.play, players: room.players, settings: room.settings, stats: room.stats }
  switch (card.game) {
    case 'closer': return <Closer card={card} {...props} />
    case 'on-beat': return <OnBeat card={card} {...props} />
    case 'same-word': return <SameWord card={card} {...props} />
    case 'blind-ranking': return <BlindRanking card={card} {...props} />
    case 'finger-down': return <FingerDown card={card} {...props} />
    case 'know-me': return <KnowMe card={card} {...props} />
    case 'one-goes': return <OneGoes card={card} {...props} />
    case 'four': return <Four card={card} {...props} />
    case 'vanish': return <Vanish card={card} {...props} />
    case 'memory': return <Memory card={card} {...props} />
    case 'reaction': return <Reaction card={card} {...props} />
    case 'rps': return <Hands card={card} {...props} />
    case 'cats': return <Cats card={card} {...props} />
    case 'safe': return <SafeCracker card={card} {...props} />
    case 'maze': return <Maze card={card} {...props} />
    case 'dial': return <Dial card={card} {...props} />
    case 'draw-guess': return <DrawGuess card={card} {...props} />
    case 'draw-same': return <DrawSame card={card} {...props} />
    case 'story': return <Story card={card} {...props} />
    case 'stars': return <Stars card={card} {...props} />
    case 'this-or-that': return <ThisOrThat card={card} {...props} />
    case 'more-likely': return <MoreLikely card={card} {...props} />
    case 'five-second': return <FiveSecond card={card} {...props} />
    case 'two-truths': return <TwoTruths card={card} {...props} />
    case 'hot-takes': return <HotTakes card={card} {...props} />
    case 'word-lightning': return <WordLightning card={card} {...props} />
  }
}
