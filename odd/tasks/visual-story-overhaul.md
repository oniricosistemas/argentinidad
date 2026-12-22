# Visual and story overhaul
Objective: turn the playable prototype into a visually compelling 16-bit browser game, with Historia, per-level intro cards and unmistakable character selection.
Branch: `feat/visual-story-overhaul` · static GitHub Pages compatible; publishing a new build needs fresh authorization.
Test runner: `npm test` (Node built-in) plus browser/visual smoke through Chrome DevTools.

## Specs

S1. “lamento informarte que es horrible como se ve... compara lo que tenemos [Image #1]  con estos juegos que hicieron otros participantes” — raise the visual quality substantially while keeping all art original; no assets, code, maps, characters or music copied from the referenced games.
S2. Referencias de calidad: “https://developerfer.github.io/cebados/”, “https://dancing-robots.pages.dev/”, “https://github.com/GerardoFC8/chaski-2532 (este me copa mucho)”. Use them only as a quality bar for visible pixel-art craft, atmosphere, palette, silhouettes, HUD/menu composition and animation.
S3. “falta la opcion de historia” — add a Historia option from the title screen with an original narrative of el Desbalance, las diez épocas y el Estabilizador; it must be skippable/returnable.
S4. “que cada vez que cambia de nivel salga una breve descripcion del mismo” — every level start/change must show an era card with number, name, era, concise description, new mechanic and bosses, and wait for explicit continuation before gameplay resumes.
S5. “en la pantalla de seleccionar personaje, no se selecciona ninguno.” — selection must be instantly visible (selected card state, border/color, check mark and preview), default hero visibly chosen, click/keyboard/touch updates it, and confirm remains usable.
S6. Keep prior game mechanics, 25-test baseline, accessibility, mobile touch, gamepad, local ranking, audio/mute, Konami bonus, checkpoints, victory flow and Pages static-path compatibility working.

## Tasks

T1 — S5: fix and redesign character selection feedback, selection state and portrait previews. Route: inline. Status: done. Commit: `5ecd2a3`.
T2 — S3: add Historia screen, narrative chapters and navigation back/title/start. Route: inline. Status: done. Commit: `5ecd2a3`.
T3 — S4: add per-era descriptions and blocking level intro cards on every level transition. Route: inline. Status: done. Commit: `5ecd2a3`.
T4 — S1, S2: build a rich original pixel-art renderer: ten distinct atmospheric backgrounds, ground/platform detail, layered sprites, bosses, particles, title/menu backdrop and polished retro HUD. Route: inline (delegation unavailable for foreign clone without consent). Status: done. Commit: `0389d42`.
T5 — S6: test and visually verify desktop/mobile/public build compatibility; update docs and commit; publish only after authorization. Route: inline. Status: done. Published on `main` at `cc0a2ad`; live verification passed.

## Log

L1. User feedback, verbatim:

> lamento informarte que es horrible como se ve... compara lo que tenemos [Image #1]  con estos juegos que hicieron otros participantes
> https://developerfer.github.io/cebados/
> https://dancing-robots.pages.dev/
> https://github.com/GerardoFC8/chaski-2532 (este me copa mucho)
>
> ademas otros detalles de nuestro juego, falta la opcion de historia, y que cada vez que cambia de nivel salga una breve descripcion del mismo,
> en la pantalla de seleccionar personaje, no se selecciona ninguno.
>
> Podemos mejorar el diseño y estas cosas?

L2. Existing baseline: 25/25 tests, full 10-level browser marathon to victory using the in-game Konami bonus, public URL `https://oniricosistemas.github.io/argentinidad/`, repo `https://github.com/oniricosistemas/argentinidad`. Current renderer is flat procedural rectangles that do not meet the reference bar.

L3. `0389d42` adds an original 1000-line renderer with ten era backdrops, parallax, ambient particles, detailed ground/platforms, hero/enemy/boss sprites, title scene and hero/story art. `5ecd2a3` adds Historia, level intro cards, state transitions, visible hero selection, new retro CSS/HUD and 28 tests. Browser verified desktop title/story/select/intro/gameplay; level 2 transition showed its own intro card; mobile 390×844 selection/intro fits and touch controls display. Console has no errors. 28/28 tests pass.

L4. Verification: `npm test` 28/28, `node --check` all `src/*.js`, `git diff --check` clean. Browser: title/story/4 chapters, hero cards show selected class/aria-pressed/check badge, switching to Ciro updates confirm label, first intro and level 2 intro show descriptions, gameplay renders new backdrop/sprites/HUD, mobile layout fits and touch controls become flex. Contact sheet of all 10 backdrops and 30 enemy/boss sprites rendered without exceptions. Ready to merge/push only after owner says go.

L5. Owner authorized publishing the overhaul. Fast-forwarded `main` to `cc0a2ad`, pushed, waited for GitHub Pages build. Live page verified at `https://oniricosistemas.github.io/argentinidad/`: HTTP 200, no console errors, all modules 200 including `renderer.js` and `story.js`, Historia visible (chapter 1/4), one visibly selected hero with 96px canvas portrait, and level 1 intro description shown.
