import type { Dealt } from '../engine/types'
import { cardKey } from '../state/room'
import { useRoom } from '../state/useRoom'
import { BlindRanking } from './BlindRanking'
import { Closer } from './Closer'
import { FingerDown } from './FingerDown'
import { FiveSecond } from './FiveSecond'
import { HotTakes } from './HotTakes'
import { KnowMe } from './KnowMe'
import { MoreLikely } from './MoreLikely'
import { OnBeat } from './OnBeat'
import { OneGoes } from './OneGoes'
import { SameWord } from './SameWord'
import { ThisOrThat } from './ThisOrThat'
import { TwoTruths } from './TwoTruths'
import type { CardActions } from './types'
import { WordLightning } from './WordLightning'

/** Picks the right game for the card. This is all Mix It Up needs to work. */
export function GameView({ dealt: { card, turn } }: { dealt: Dealt }) {
  const { room, me, send } = useRoom()
  const on = cardKey(room)
  const act: CardActions = {
    update: (play) => send({ type: 'play', on, play }),
    pick: (slot, value, rule, restartTimer) => send({ type: 'pick', on, slot, value, rule, restartTimer }),
    timeUp: (rule) => send({ type: 'time-up', on, rule }),
    word: (slot, value, round, untilSame) => send({ type: 'word', on, slot, value, round, untilSame }),
    place: (sides, item, rank) => send({ type: 'place', on, sides, item, rank }),
    finish: (score, play) => send({ type: 'finish', on, score, play }),
  }
  const props = { turn, me, act, play: room.play, players: room.players, settings: room.settings, stats: room.stats }
  switch (card.game) {
    case 'closer': return <Closer card={card} {...props} />
    case 'on-beat': return <OnBeat card={card} {...props} />
    case 'same-word': return <SameWord card={card} {...props} />
    case 'blind-ranking': return <BlindRanking card={card} {...props} />
    case 'finger-down': return <FingerDown card={card} {...props} />
    case 'know-me': return <KnowMe card={card} {...props} />
    case 'one-goes': return <OneGoes card={card} {...props} />
    case 'this-or-that': return <ThisOrThat card={card} {...props} />
    case 'more-likely': return <MoreLikely card={card} {...props} />
    case 'five-second': return <FiveSecond card={card} {...props} />
    case 'two-truths': return <TwoTruths card={card} {...props} />
    case 'hot-takes': return <HotTakes card={card} {...props} />
    case 'word-lightning': return <WordLightning card={card} {...props} />
  }
}
