# LANTERNFALL: tend the last lighthouse, build your deck, silence the Drowned Bell — 13 floors, 28 cards, 11 tide-born enemies, 8 relics, 1 boss

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yuyan5319-crypto/makefun-best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yuyan5319-crypto/makefun-best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

You are the last Keeper of a drowning lighthouse. Each run, climb a
**13-floor branching map of rooms** — battles, elites, campfires, a gull-run
shop, mystery events, treasure — building a deck card by card, until floor 13
where **THE DROWNED BELL** tolls under the water. Silence it before your light
goes out.

## The game in numbers

- **13 floors**: 12 branching room rows + the boss, every path ends at the Bell
- **28 cards**: starter/common/uncommon/rare, attacks, skills and powers,
  each with an upgraded (+) form — Vulnerable, Weak, Burn, Strength, Thorns,
  Block, multi-hit, AoE, exhaust and energy/draw engines that combo
- **11 enemies**: Razor Gulls to the Young Leviathan, 2 elites and 1 boss,
  every one telegraphing its **intent** (Attack 6×2, Block, Strength +2,
  Weak/Vulnerable) above its head so each turn is a planning puzzle
- **8 relics** from elites, treasure, events and the shop
- **3 mystery events**, campfire heal-or-upgrade, shop with card removal
- A full run is winnable and losable: victory and defeat screens with stats

## How to play

Open `game/index.html` in desktop Chrome (static files, no build step, no
network requests — art is inline SVG, sound is a WebAudio synth).

- **Mouse**: click a glowing room; click a card, then click an enemy to strike
- **Keyboard**: `1`–`9` play/select cards, `←`/`→` aim, `Enter` confirm /
  end turn, `D` view deck, `M` mute, `Esc` cancel, `R` new run after an ending
- You have **3 Energy** per turn and draw 5. Block resets each turn.
  Vulnerable = +50% damage taken, Weak = −25% damage dealt, Burn ticks down
  at the start of the enemy's turn.

## Layout

- `game/index.html` + `game/src/` — the game (`data.js` tables, `main.js`
  rules + rendering, `art.js` SVG art, `audio.js` synth, `style.css` look)
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes
  `dossier.json` via `vendor/makefun-game.ts`)
- `screenshots/` — battle, map, reward and boss, real renders of the game
- `node serve.ts` — local preview at http://localhost:8080
- `node selftest.mjs` — headless rules/data sanity checks

MIT licensed. Original names, art and music; no existing game's assets.
