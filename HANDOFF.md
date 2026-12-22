# Gutter Games: handoff

Webcam party game in the same homeless-humour style as Gutter Grand Prix. It lives in its own folder and repo:
`C:\Users\jarek\source\repos\gutter-games`. The kart game (`..\pimp-my-kart`) is finished, pushed to `main` (`db89173`) and was not changed by this work.

## What was asked for
- "yeah build a huge party game like this in separate repo. Make a new folder" (after a list of webcam game ideas: karts as one mode, a cup that mixes minigames, prize ceremony reused).
- Then: stop, and write this file so work can continue in another window.

## State
- Playable from start to finish. Committed locally on `main`; no GitHub repo or remote exists (the `gh` tool is not installed here).

## Run it
`python -m http.server 8000` in this folder, then http://localhost:8000. The camera needs localhost or https.

## How it works
Plain scripts sharing one global scope, no build step. Load order is in `index.html`.

| File | What it does |
|---|---|
| `js/body.js` | `Body`: one 9-point skeleton for webcam players, keyboard players and rivals, and all gesture reading (`motion`, `flaps`/`take()`, `lean()`, `x`, `zones`, `is(pose)`, `fit(pose)`, `raised()`). `Cam`: webcam, pose tracker, who is who, live face cut-outs. Keyboard mapping. |
| `js/art.js` | All drawing on a 1600 x 900 stage: backdrops, people, cop/bouncer, pigeon, items (`THINGS`), particles (`FX`) |
| `js/sound.js`, `js/voice.js` | Synthesised sounds and music, spoken lines with captions |
| `js/games/base.js` | `Game` base class and the `GAMES` list. A game has `step(dt)`, `draw(g)`, `marks()`, `think(p, dt)` for rivals, `keys(p, k)` for keyboards |
| `js/games/*.js` | The 11 minigames |
| `js/cup.js` | Prize ceremony |
| `js/main.js` | Lobby, camera check, game picker, instructions, countdown, scores, kart frame. `window.PARTY` is the test hook |
| `kart/` | Copy of the kart game in an iframe. Changes to it: `js/embed.js` added, plus its script tag, one CSS rule and removal of the `claude-share` tag in `kart/index.html`. It uses the party game's camera and tracker |
| `dev/` | Test scripts (below) |

Games: Trolley Heist (`sneak`), Dumpster Dive, Sober, Officer (`bouncer`), Pigeon Boss, Bin Brawl (`fight`), Busker Hero, Hole in the Wall, Bed Time (`pump`), Walk of Shame, Rent Is Due (`dodge`), Last Kebab (`draw`), Gutter Grand Prix (`kart`).

Always 4 contestants; rivals fill empty places. Parties of 5, 8 or all 12 games, or just one. Points 10/7/4/2, ties share the better place, last game counts double. Raising a hand moves the screens on.

## Tested
- All 11 minigames, rivals only and with fake webcam players (jitter, 110 ms delay, 25 fps, different arm lengths): all run to the end.
- Arm length: hand speed is now scaled by each player's reach. Bin Brawl and Pigeon Boss no longer favour long arms. Bed Time (`pump`) may still slightly favour them.
- A short party (kart race, then Last Kebab): kart result, double points, ceremony, new party and quit all work. Seven other games in a row also scored correctly.
- Chrome's fake camera: camera opens, tracker loads, camera check, raising a hand, kart race with two camera players.
- Real key presses in five games; phone landscape and turned-page screenshots.

## Not checked
- Real people on a real webcam, a real phone, how the sound comes across. Most likely to need tuning: `sneak.js` freeze limit (.95) and run speed, `fight.js` punch speed (5.6), `pigeon.js` lift (190), `pump.js` air per pump (.017).

## Test scripts
From `dev/`, each needs a free port (it also uses port + 1) and Chrome:
- `A=0 B=4 node g.js .. 8910 g1.js`: rivals only, games A to B-1, with screenshots
- `L=3,7 node g.js .. 8950 g2.js`: fake webcam players, listed game numbers (order of `GAMES`, 0 to 10)
- `SHORT=1 node g.js .. 8970 g3.js`: kart race, one minigame and ceremony; without `SHORT` all 12 games (slow)
- `L=0,7 node g.js .. 8910 g5.js`: screenshots; `node g.js .. 8990 g6.js`: keys and phone layouts
- `node gcam.js .. 8980 g4.js`: camera and tracker startup
- `python gs.py out.png 2 a.png b.png ...`: joins screenshots into one sheet

## Worth knowing
- `kart/audio/race.mp3` is the owner's music, copied from the kart game. Its README says to check the rights before sharing publicly.
- Jumping and crouching were removed from the kart game because they did not work well on webcam, so none of these games use them.
