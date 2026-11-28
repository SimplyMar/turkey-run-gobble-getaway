# Gobble Getaway: Pip vs. the Hollis Farm

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/SimplyMar/turkey-run-gobble-getaway/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/SimplyMar/turkey-run-gobble-getaway/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thanksgiving is Thursday, and Pip the turkey has seen the calendar. Run 1,850 metres from the
farmyard gate, through the pumpkin patch and a lantern-lit barn, across the farmhouse kitchen and out
the back door to the woods, with the whole Hollis farm on your tail:

- **Farmer Hollis** chases, throws carving knives (high ones to duck, low ones to hop), sprints to
  corner you, lunges when he is close and, when you hide, hunts the barn with his lantern.
- **Biscuit the beagle** charges along the ground behind you and sniffs out turkeys hiding in cover.
- **Aunt Marge** lobs rolling pins from her kitchen counter.
- **The ovens** roar in a three-second cycle: time your crossing, or jump and flap over the flames.

![Kitchen chase](screenshots/1-kitchen-chase.jpg)

| Title | Hiding in the barn | Escaped |
| --- | --- | --- |
| ![](screenshots/2-title.jpg) | ![](screenshots/3-barn-stealth.jpg) | ![](screenshots/4-escaped.jpg) |

## What is in it

| | |
| --- | --- |
| Stages | The Farmyard · Pumpkin Patch · The Barn at Dusk · Farmhouse Kitchen, then the woods |
| Hunters | Farmer Hollis (8 behaviours: chase, windup, lunge, sprint, search, lost, distracted, tumble), Biscuit, Aunt Marge |
| Obstacles | 20 kinds: bales, fences, chickens, mud, laundry, haystacks, pumpkins, rolling pumpkins, crows, scarecrows, crates, pitchforks, beams, barrels, ovens, stock pots, cleaver racks, the pantry, Marge's counter |
| Stealth | Hold ↓ inside a haystack, pumpkin pile, barrel or the pantry; a meter shows how close the lantern is to finding you. Fidgeting or a sniffing beagle gives you away |
| Corn bait | Every third golden corn is a bait cob: toss it behind you (E) and Hollis stops to look while Biscuit stops to eat. Thrown during a search, it shakes Hollis off for good |
| Power-ups | Feather Shield, Pumpkin Spice, Cranberry Smoke, Golden Wishbone |
| Fair knocks | Farm clutter only trips you (Hollis gains ground); knives, flames, steam, rolling pins and his grab cost a feather. Each new stage grows a lost feather back |
| Reasons to run again | Three rotating challenges per run, medals, a grade from S (Free Bird) to E (Stuffing), best score |
| Feel | Coyote time and jump buffering, variable jump height, a chase cam that leans in when danger is close, screen shake, callouts, a synthesised hoedown and sound effects |

## Play

| Key | Does |
| --- | --- |
| ← → / A D | drop back or press ahead (useful to time the ovens) |
| ↑ / W / Space / click | jump; again in the air to flap |
| ↓ / S | duck; inside cover, hold to hide |
| Shift | gobble dash |
| E / F / right-click | toss corn bait behind you |
| P / Esc · M · R | pause · sound · run again |

## Run it

```sh
node serve.ts                                        # play at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts  # hand-in: game/, screenshots/, dossier.json
node tools/simulate.mjs 30                           # autopilot balance check in Node, no browser
node serve.ts --port 8093 & node tools/capture.mjs <playwright-core> --base http://127.0.0.1:8093
```

The screenshots are real frames of the game: each scene in `game/src/shots.js` plays seeded runs of
the actual rules with the autopilot and keeps the most telling frame. The balance check plays 30
seeded runs at three skill levels; the best autopilot escapes about half of them, usually narrowly.

Everything is plain canvas drawing and Web Audio synthesis in `game/src/` (rules in `world.js`,
`pip.js`, `pursuers.js`, `hazards.js`, `course.js`; drawing in `render/`): no library, no image or
sound file, no network request.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
