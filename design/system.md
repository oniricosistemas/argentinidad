# Game UI design system

Source inventory for the existing game UI. Values below are observed in project files; no new product tokens are presented as existing tokens. Sources were read on 2026-12-22.

## Color tokens

| Token / role | Value | Use | Source |
|---|---|---|---|
| `--ink` | `#f7efda` | Primary text | `styles.css` |
| `--muted` | `#a6b4b0` | Secondary text | `styles.css` |
| `--bg` | `#070c17` | Page background | `styles.css` |
| `--panel` | `#0d1728` | Main surfaces | `styles.css` |
| `--panel-2` | `#111f31` | Raised / layered surface | `styles.css` |
| `--line` | `#395163` | Default border | `styles.css` |
| `--line-bright` | `#7e9b9d` | Emphasized border | `styles.css` |
| `--gold` | `#f3c85f` | Primary action / era accent | `styles.css` |
| `--mint` | `#63e6c6` | Selection / success / secondary accent | `styles.css` |
| `--coral` | `#ff7b72` | Lives / danger | `styles.css` |
| `hero.malena` | `#62e6c6` | Malena identity | `src/characters.js` |
| `hero.ciro` | `#ffd166` | Ciro identity | `src/characters.js` |
| `hero.tana` | `#ff7b72` | Tana identity | `src/characters.js` |

Canvas level colors are data-driven and local to each era (`src/levels.js`); preserve them as scene palettes rather than promoting all 60+ colors to shared UI tokens.

## Typography

| Role | Existing stack / size | Source |
|---|---|---|
| UI body | `'Trebuchet MS', 'Segoe UI', ui-sans-serif, sans-serif` | `styles.css` `--sans` |
| Labels / controls / pixel UI | `'Courier New', ui-monospace, monospace` | `styles.css` `--mono` |
| Menu title | `clamp(34px, 5.5vw, 72px)`, weight `900`, tightly tracked | `styles.css` `.game-logo` / `h1` |
| Screen heading | `clamp(21px, 3vw, 34px)`, monospace, weight `900` | `styles.css` `h2` |
| Body copy | `13px` with `1.45` line-height | `styles.css` `.pitch`, `.panel-lead` |
| Micro label | `8–10px` monospace, uppercase and letter-spaced | `styles.css` `.eyebrow`, HUD, labels |

Fonts are system stacks; there are no remote font requests.

## Spacing and density

There are no named spacing tokens. Observed values: page padding `clamp(10px, 2.2vw, 28px)`; panels `clamp(16px, 2.8vw, 28px)`; button/card/action gaps `8–11px`; compact HUD padding `6–10px`; game-frame aspect ratio `16 / 9`. Keep these as existing usages, not as invented semantic tokens. On narrow screens the frame switches to a tall, viewport-bounded layout (`styles.css`, `@media (max-width: 760px)`).

## Radius and edges

No `border-radius` token or rounded component style is present in `styles.css`; the game uses square, pixel-aligned corners, 2px borders, and hard offset shadows. The hero portrait alone uses a polygonal pixel silhouette via `clip-path` in `.hero-avatar`.

## Shadows and depth

| Pattern | Value / source |
|---|---|
| Game frame | `0 0 0 5px #07101c`, deep ambient shadow, inset frame — `.game-frame` |
| Menu/card depth | `7px 7px 0 rgba(2, 5, 12, .9)` — `.screen-panel` |
| Buttons | `3px 3px 0 #030812` (primary has a warm brown offset) — `.button` |
| Small labels | `1px 1px 0 #07101a` — HUD and captions |

Keep hard shadows discrete and use them to reinforce the pixel-art/arcade frame, not to wrap every piece of content.

## Motion

| Interaction | Existing behavior |
|---|---|
| Buttons | `transform` / color / border transitions around `.08s` |
| Character cards | short `.1s` lift and selection transition |
| Toast / boss health | `.15s` fade/width transition |
| Game scene | Canvas animation via `requestAnimationFrame` in `src/game.js` and `src/renderer.js` |

The existing CSS has no `prefers-reduced-motion` override. New artboards must respect reduced motion for any nonessential ambient animation and keep all state understandable without motion.

## Components and states

| Component | Existing rule / source |
|---|---|
| Game viewport | `index.html` `#game-canvas`; frame and touch layers in `styles.css` |
| Screen panel | semantic sections with `[data-screen]`, one visible at a time; `src/main.js` `syncUI()` |
| Primary / secondary action | `.button.primary` warm gold; `.button.secondary` mint outline |
| Character card | `.hero-card`; selected state uses identity color, check badge, portrait and stats; `src/main.js` `buildHeroCards()` |
| HUD | `#hud`: era, lives, weapon, score, pause; `index.html` |
| Boss bar | `#boss-hud` and `.boss-bar`; name, phase and health from `src/main.js` callbacks |
| Toast | `#hud-message`, short-lived and announced with `aria-live="polite"` |
| Touch controls | `.touch-controls`; shown on coarse pointer / narrow viewports |
| Story / level card | `#story-canvas`, `#intro-*` surfaces; content in `src/story.js` and `src/levels.js` |

## Sync self-check

- Source tokens are limited to the project’s current stylesheet and hero/level data.
- Font families are local system stacks; no external font or asset is required.
- New screen artboards should keep keyboard, touch and reduced-motion behavior legible.
