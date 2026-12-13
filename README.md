# Sunny Cove — One Cast at a Time

![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/giao3666/makefun-fishing-game/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/giao3666/makefun-fishing-game/reward.svg)

A bright one-button fishing game for the [make.fun best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).

Cast from a sunny pier into turquoise water you can see through. Hold and
release to pick shallow, mid or deep water; ignore the nibbles and strike
on the big splash; then read the fish — it telegraphs every lunge, dive
and leap before it moves, so the tension duel is about timing, not
mashing. Twelve original species, three spots (Sunny Pier, Coral Reef,
Deep Drop), rod and bait upgrades, a fish log, and a harbour shop where
the day's haul turns into better gear. Morning, noon and golden
afternoon change which fish rise, and it never gets dark.

## Play

Open `game/index.html` in a desktop browser, or run `node serve.ts` and
visit http://localhost:8080. Space or click does everything; `1`-`3`
switch spots, `B` swaps bait, `L` opens the log and shop.

## Layout

- `game/src/fish-data.js` — species, spots and gear tables
- `game/src/fish-art.js` — procedural painter, one body plan per species
- `game/src/scene.js` — sky, sea cutaway, pier and fisher
- `game/src/hud.js` — title, tension meter, catch card, log and shop
- `game/src/audio.js` — WebAudio synth, no audio files
- `game/src/game.js` — state machine and the tension duel
- `main.ts` — copies `game/` and `screenshots/` out and writes the dossier
