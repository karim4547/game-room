# Game Room

Seven card games for two people on a call. Built for phones first. No accounts and no server.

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

In 5-Second Rule, `{me}` becomes the name of whoever is answering and `{them}` the other player.
If the repo or site is public, so are the jokes you put in these files.
Changing the cards also reshuffles the decks, so both phones need to reload to match.

## Playing on two phones

Pick "Two phones, same cards" and type the same 4-letter code on both. The code decides the shuffle, so both phones deal the same cards in the same order. The phones do not talk to each other: each of you taps on your own, and scores are kept on each phone. If one gets ahead, compare card numbers and use the back arrow.

## Folders

```
.github/workflows/deploy.yml   builds and publishes to GitHub Pages
src/
  data/         prompt packs (JSON), packs.ts loads them, games.ts has names, colors and icons
  engine/       deck.ts shuffles and deals, types.ts describes a card
  state/        room.ts holds all state and rules, transport.ts is where live sync plugs in
  games/        one file per game, GameView.tsx picks the right one
  components/   cards, countdown ring, buttons, player sheet, lobby scene
  screens/      lobby, table, round over, scores
  hooks/        useCountdown
  lib/          vibration, sound and confetti
  index.css     design tokens and card-back patterns
```

## Adding live sync later

All room state is one plain object, changed only by JSON actions through `reduce()` in `src/state/room.ts`. Timers store the time they started, not the seconds left.

1. In `transport.ts`, write a second transport that broadcasts each action to a channel named after the room code (Supabase Realtime or Firebase) and applies the ones that come in.
2. Send the full room state to a phone that joins late.
3. Keep `screen` and `settings.sound` local to each phone, and correct for clock differences in `startedAt`.
4. Let only one phone report a timer running out.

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
