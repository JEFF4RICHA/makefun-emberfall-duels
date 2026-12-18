# makefun-emberfall-duels

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/JEFF4RICHA/makefun-emberfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/JEFF4RICHA/makefun-emberfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Emberfall Duels — Lanterns of the Ninth Tide** is an original card
duel on a lantern-lit harbour table. You (34 life) face the Tide Warden
(48 life) across a shared 26-card deck in four suits: Ember hits, Tide
shields and draws, Stone armours and reflects, Gale chains cheap plays.
Repeating one suit builds a chain worth +2 power per link; switching
suits triggers an elemental reaction — Steam Burst, Wildfire, Maelstrom
and nine more. The Warden telegraphs its intent every round, so guard
when it winds up a heavy strike and punish when it braces. Energy grows
from 3 to 5 as rounds pass; shields halve each round. Win or lose, you
get a grade (S–E), score, damage and best-chain tally. Synthesized
suit chimes, particle bursts and floating damage numbers throughout —
no libraries, no network, plain canvas and ES modules.

## Run it

```sh
node serve.ts
# open http://localhost:8123/game/
```

Or open `game/index.html` in a desktop browser. Click a card or press
1–8 to play it, Space ends the turn, M mutes. `main.ts` (Node 22)
packages the game, screenshots and `dossier.json` for the make.fun
grader:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/src/config.js` — suits, the 16-card pool, deck recipe, reactions
- `game/src/engine.js` — duel rules, chain/reaction resolution, Warden AI
- `game/src/paint.js` — harbour scenery, lanterns, portraits, card art
- `game/src/render.js` — title, duel table, cards, HUD, win/loss verdicts
- `game/src/audio.js` — synthesized WebAudio suit motifs
- `game/src/main.js` — input, loop, staged screenshot scenes
