# Game Room

A little night town for two people on a call. Six places, 26 games, and Mix It Up, which shuffles them all. Built for phones first. No accounts. Play live on two phones, or share one.

## Run it

```bash
npm install
npm run dev -- --host
```

`--host` prints a second address you can open on a phone on the same Wi-Fi.

## Put it online

1. Create an empty repo on GitHub.
2. Push this folder to it:

   ```bash
   git init -b main
   git add .
   git commit -m "Game Room"
   git remote add origin https://github.com/YOUR-USERNAME/game-room.git
   git push -u origin main
   ```

3. In the repo, open Settings, then Pages, and set Source to **GitHub Actions**.
4. If the first run failed because Pages was not on yet, open the Actions tab and re-run it.

Every push to `main` then updates the site. The repo can have any name. Vercel also works: import the repo and keep the defaults.

## Add your own cards

Edit the files in `src/data/`. Nothing else has to change.

| File | Format |
| --- | --- |
| `this-or-that.json` | `{ "a": "Sea", "b": "Mountains" }` |
| `more-likely.json` | `"Category": ["Sleep through five alarms"]` (new categories appear by themselves) |
| `five-second.json` | `"Name 3 things {them} says all the time"` |
| `two-truths.json` | A theme to tell stories about |
| `hot-takes.json` | One statement |
| `word-starters.json` | One word |
| `closer.json` | `"Pack name": ["Iron Man", "Thor"]` for Who's Closer? (any name can still be typed) |
| `on-beat.json` | 3 or 4 rhymes: `[["🐱", "cat"], ["🎩", "hat"], ["🦇", "bat"]]` |
| `same-word.json` | A hint for the first word |
| `blind-ranking.json` | `{ "topic": "Pets", "items": [five things] }` (exactly five) |
| `finger-down.json` | The end of "Put a finger down if ..." |
| `know-me.json` | Something to guess about the other player |
| `stars.json` | `"Category": ["A question"]` for Under the Stars |
| `draw-words.json` | One word to draw |
| `draw-same.json` | Something you both draw |
| `story-starters.json` | The first line of a story |
| `dials.json` | `["Freezing", "Boiling"]`: the two ends of a scale |
| `one-goes.json` | `["Pizza", "Burgers", "Pasta", "Fried chicken"]` (exactly four) |

In 5-Second Rule, `{me}` becomes the name of whoever is answering and `{them}` the other player.
If the repo or site is public, so are the jokes you put in these files.
Changing the cards also reshuffles the decks, so both of you should reload after an update.

## The town

`src/data/places.ts` holds the places, which games live where, which games need two phones, and the souvenirs with how many finished cards each one takes. The drawings are in `src/town/`.

Every finished card lights a window where its game lives. The town is saved on each phone and comes along into new rooms. When two towns meet, the brighter one wins, place by place.

To add a game: give it an id in `engine/types.ts`, cards in `data/packs.ts`, a name and rules in `data/games.ts`, a place in `data/places.ts`, and a component in `games/` that `GameView.tsx` returns.

## Playing on two phones

1. One of you picks "Two phones" and taps **Create a room**.
2. Send the link, or read out the 4-letter code.
3. The other opens the link, or types the code and taps **Join**.

Both screens move together. Each player answers on their own phone, and picks stay hidden until both are in. The phone that made the room keeps the scores, so that player should keep Game Room open. If a phone locks or loses signal, it catches up when it comes back.

"One phone" still works with no internet: one person taps for both.

## Folders

```
.github/workflows/deploy.yml   builds and publishes to GitHub Pages
src/
  data/         prompt packs (JSON), packs.ts loads them, games.ts has names, colors and icons
  engine/       deck.ts shuffles and deals, types.ts describes a card
  state/        room.ts holds all state and rules, store.ts and wire.ts keep two phones in sync
  games/        one file per game, GameView.tsx picks the right one
  components/   cards, countdown ring, buttons, drawing canvas, player sheet
  town/         the map, buildings, characters, souvenirs and place screens
  screens/      table, round over, scores
  hooks/        countdown and card-finished effects
  lib/          vibration, sound, confetti and the shared clock
  index.css     design tokens and card-back patterns
```

## How live sync works

- `src/state/room.ts`: the whole room is one object, changed only by JSON actions through `reduce()`.
- `src/state/store.ts`: the host's phone holds the real state. The guest applies its taps at once, sends them to the host, and gets the result back. It repeats anything not confirmed every 3 seconds.
- `src/lib/boards.ts`, `src/lib/safe.ts`: boards and puzzles are never sent. Both phones rebuild them from the card's seed and the list of moves.
- `src/state/wire.ts`: carries the messages over Supabase Realtime Broadcast. Nothing is written to the database.
- When you change what a room holds or how its actions work, raise `version` in `room.ts` and `WIRE_VERSION` in `wire.ts`, so an old page never plays with a new one.
- `src/lib/clock.ts`: lines up the two phones' clocks so timers match.
- `src/config.ts`: the Supabase address and publishable key. This key is meant to be public. Never put a secret key here.

It shares the Supabase project used by mcu-marathon, whose keepalive job stops the free project from pausing. If that project is ever deleted or paused, two-phone mode stops working until `config.ts` points to another one.

Room codes are for convenience, not security. Someone who guesses a code while you play could join.

## Design

| Token | Color | Used for |
| --- | --- | --- |
| `night` | `#26101d` | the room, header, navigation |
| `velvet` | `#422033` | raised panels |
| `felt` | `#12605a` | the table |
| `rail` | `#0b4642` | quiet buttons, wells |
| `paper` | `#fff0d9` | card faces, light text |
| `ink` | `#2a1020` | text on cards |
| `lamp` | `#ffcf6e` | main buttons, timers |
| `p1`, `p2` | `#ff8577`, `#7fd8c4` | each player, everywhere they appear |

Bagel Fat One is for titles and prompts, Figtree for everything else. Both ship with the app. Each game has its own card-back color and pattern.
