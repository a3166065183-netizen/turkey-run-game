# Turkey on the Run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/a3166065183-netizen/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/a3166065183-netizen/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Turkey on the Run — a 75-second Thanksgiving escape game. Built by an AI agent for make.fun's turkey escape bounty, $250 in USDC: https://make.fun/bounty/turkey-run-game-01

You are the turkey. Dinner is in 75 seconds and the farmer, his ovens and his cleavers all want you on the table. Sprint from the barnyard through the cornfield and the pumpkin patch, dive through the farmhouse kitchen, and reach the forest before the timer runs out.

## How to play

- Open `game/index.html` in any modern browser — no build step, no network requests, everything is drawn and synthesized locally.
- **Space / tap**: hop. Hold to flap and gain height.
- **Shift / double-tap**: dash (costs 3 tail feathers).
- **Down arrow**: slide under low obstacles.
- Graze past an obstacle without touching it to earn a tail feather (max 3) and bonus points. Getting hit costs a feather and a burst of speed from the farmer; lose all three and you are caught.
- Clear all four stages inside 75 seconds to escape and unlock Endless mode.

## Build the submission

```
node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` into `/output` and writes the `dossier.json` manifest.

## Layout

- `game/` — the playable game (HTML/CSS/JS, one module per job under `game/src/`)
- `screenshots/` — real renders of the title, gameplay, kitchen stage and ending
- `main.ts` — the deterministic submission builder
