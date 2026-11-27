# Gobble Getaway

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/SimplyMar/turkey-run-gobble-getaway/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/SimplyMar/turkey-run-gobble-getaway/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thanksgiving is Thursday, and Pip the turkey has other plans. Outrun Farmer Hollis from the sunset
farmyard through the pumpkin patch and across the farmhouse kitchen to the woods: jump hay bales,
duck washing lines and hanging pans, dodge the carving knives he throws, long-jump the ovens when
their doors blast fire across the floor, and dive into a haystack, apple barrel or pantry to make
him search past you with his lantern. Three feathers, one farmer, no second helpings.

![Title screen](screenshots/1-title.jpg)

| Hiding in the hay | The kitchen | Caught |
| --- | --- | --- |
| ![](screenshots/2-farmyard-hide.jpg) | ![](screenshots/3-kitchen-ovens.jpg) | ![](screenshots/4-caught.jpg) |

## Play

| Key | Does |
| --- | --- |
| ← → / A D | ease off or push the pace |
| ↑ / W / Space / click | jump; again in the air to flap |
| ↓ / S | duck (and fast-fall); beside hay, a barrel or the pantry: hide |
| Shift / right click | gobble dash: a burst of speed that shrugs off one bump |
| P / Esc | pause · M sound · R run again |

Hide only when the farmer is far enough back not to see you; jump out once he has gone the wrong
way and you shake him off. Each hiding spot works once. Corn, close shaves and shake-offs score.

## Run it

```sh
node serve.ts                     # play at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: game/, screenshots/, dossier.json
node tools/simulate.mjs 30        # autopilot balance check, no browser
```

Everything is plain canvas drawing and Web Audio synthesis in `game/src/`: no library, no image or
sound files, no network request.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
