import type { Dealt } from '../engine/types'
import { useRoom } from '../state/context'
import { FiveSecond } from './FiveSecond'
import { HotTakes } from './HotTakes'
import { MoreLikely } from './MoreLikely'
import { ThisOrThat } from './ThisOrThat'
import { TwoTruths } from './TwoTruths'
import { WordLightning } from './WordLightning'

/** Picks the right game for the card. This is all Mix It Up needs to work. */
export function GameView({ dealt: { card, turn } }: { dealt: Dealt }) {
  const { room, send } = useRoom()
  const props = { turn, send, play: room.play, players: room.players, settings: room.settings, stats: room.stats }
  switch (card.game) {
    case 'this-or-that': return <ThisOrThat card={card} {...props} />
    case 'more-likely': return <MoreLikely card={card} {...props} />
    case 'five-second': return <FiveSecond card={card} {...props} />
    case 'two-truths': return <TwoTruths card={card} {...props} />
    case 'hot-takes': return <HotTakes card={card} {...props} />
    case 'word-lightning': return <WordLightning card={card} {...props} />
  }
}
