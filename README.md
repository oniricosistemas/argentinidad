# Lo atamo con alambre: El peso de la historia

A homemade pixel-art run-and-gun through ten Argentine eras. Pick one of three original characters, fight through changing mechanics and bosses, and try to recover the Estabilizador without losing all three lives.

## Quick start

Requirements: Node.js 22+ for tests and Python 3 for the local static server. There are no third-party runtime dependencies.

```bash
npm test
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000>, or play the published build at <https://oniricosistemas.github.io/argentinidad/>. The game is plain HTML/CSS/JavaScript with Canvas 2D; it does not need a backend or build step.

## Controls

| Action | Keyboard | Touch / gamepad |
|---|---|---|
| Move | WASD or arrow keys | On-screen arrows / left stick or D-pad |
| Jump | Space, W or Up | SALTO / A |
| Crouch | S or Down | ▼ / B |
| Fire | X or J | FUEGO / X or right trigger |
| Change weapon | 1–5 | LB/RB |
| Pause | Escape | PAUSA button |

Click **SONIDO** to enable or mute the original synthesized music and sound effects. Music begins only after a user gesture, following browser autoplay rules.

## What is in the prototype

- Ten data-driven historical eras, each with a distinct palette/mechanic and a miniboss plus final boss.
- Three selectable characters, ten enemy behaviors, five weapon patterns, pickups, checkpoints, and a three-phase final encounter.
- Start, character select, controls, pause, Game Over, victory, HUD, local top-ten ranking, and an original Konami-code reward.
- Scores stay in this browser's local storage; they are not sent to a server.
- The complete ten-era run was played through in the browser to the victory screen using the built-in Konami bonus; a separate no-bonus difficulty review is still recommended.

## GitHub Pages

Published from branch `main` at the repository root via GitHub Pages:

- Repository: <https://github.com/oniricosistemas/argentinidad>
- Play URL: <https://oniricosistemas.github.io/argentinidad/>

The app uses relative asset/module paths, so it works from the Pages repository subpath.

## Delivery notes

- **Technologies:** HTML, CSS, JavaScript ES modules, Canvas 2D, Web Audio API, Node.js built-in `node:test`.
- **AI-assisted tools:** el Gentleman in Pi for implementation; Google supplied the historical-era summary provided by the participant. All game art and sound are original procedural work; no borrowed game assets are used.
- **Repository / public play URL:** <https://github.com/oniricosistemas/argentinidad> · <https://oniricosistemas.github.io/argentinidad/>
- **Development time:** about 1 h 45 min of implementation in this session (first feature commit 00:32 UTC to victory verification around 02:16 UTC), plus final checks. Update this if the release is scheduled later.

Tracked requirements and work units: [`odd/tasks/argentinidad-run-and-gun.md`](odd/tasks/argentinidad-run-and-gun.md).
