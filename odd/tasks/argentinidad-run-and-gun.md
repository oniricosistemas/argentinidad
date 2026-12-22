# Lo atamo con alambre: El peso de la historia
Objective: deliver a finishable original browser-based 2D run-and-gun for the competition brief.
Branch: `feat/argentine-history-run-and-gun` · delivery: reviewable local work units; publishing remains the user's decision.
Test runner: Node.js built-in `node:test` for deterministic logic plus browser playthrough/smoke checks (no project files existed at kickoff). File: `odd/tasks/argentinidad-run-and-gun.md`.

## Specs

S1. “Videojuego 2D de desplazamiento lateral (Run & Gun).” “Estética retro, pixel art de 8 o 16 bits.” “Ambientación, personajes y universo originales.” “Jugable desde el navegador.”

S2. “Mínimo **3 personajes seleccionables**.” “Cada personaje debe tener habilidades, atributos y apariencia diferentes.” “Animaciones de movimiento, salto, disparo, daño y muerte.”

S3. “Correr, saltar y agacharse.” “Disparar en múltiples direcciones.” “Plataformas y obstáculos.” “Sistema de colisiones.” “Tres vidas por partida.” “Invulnerabilidad temporal al recibir daño.” “Checkpoints.”

S4. “Como mínimo, cinco tipos de armas: Disparo convencional. Disparo múltiple. Láser. Lanzallamas. Lanzacohetes.” “Además, deberán existir potenciadores de velocidad, protección y vidas adicionales.”

S5. “Los 10 niveles” con estas épocas: “Etapa Precolombina (Hasta 1516)”; “Conquista y Época Colonial (1516–1810)”; “Revolución e Independencia (1810–1820)”; “Autonomías Provinciales y Guerras Civiles (1820–1852)”; “Organización Nacional (1852–1880)”; “La República Conservadora y el Modelo Agroexportador (1880–1916)”; “Los Primeros Gobiernos Radicales (1916–1930)”; “La ‘Década Infame’ y la Inestabilidad Institucional (1930–1943)”; “El Peronismo y la Era de Golpes y Proscripciones (1943–1983)”; “La Recuperación Democrática y el Siglo XXI (1983–Actualidad)”. “Cada nivel debe tener una ambientación diferente y agregar alguna dificultad o mecánica nueva.”

S6. “Mínimo 8 tipos de enemigos con comportamientos diferentes.” “Enemigos terrestres, voladores y a distancia.” “Un jefe al final de cada nivel.” “Cada jefe debe tener un patrón de ataque diferente.” “El jefe final debe tener al menos tres fases.”

S7. “Pantalla de inicio.” “Selector de personajes.” “Instrucciones y controles.” “HUD con vidas, arma, puntuación y nivel.” “Menú de pausa.” “Pantalla de Game Over.” “Pantalla de victoria.” “Ranking local de puntuaciones.”

S8. “Música de estilo retro.” “Efectos de sonido para disparos, explosiones, saltos y daño.” “Música especial para los jefes.” “Posibilidad de silenciar el juego.”

S9. “El juego debe ser completamente funcional y poder terminarse.” “No se permite descargar un juego terminado y modificarlo.” “No se permite copiar personajes, mapas, música ni recursos originales de otros videojuegos.”

S10. “Puntos extra”: “Multijugador cooperativo local.” “Compatibilidad con joystick.” “Compatibilidad con dispositivos móviles.” “Escenarios destructibles.” “Secretos y niveles ocultos.” “Sistema de logros.” “Cinemáticas e historia.” “Código Konami con alguna sorpresa original.”

S11. “Cada participante deberá compartir: Nombre del videojuego. Enlace para jugar directamente desde el navegador. Repositorio de GitHub. Tecnologías utilizadas. Herramientas de IA utilizadas. Tiempo de desarrollo.”

S12. Premisa creativa acordada: “La trama sería tratar de encontrar la estabilidad económica y politica que tanto nos tiene al mal traer”; título tentativo **“Lo atamo con alambre: El peso de la historia”**. La sátira apunta a los ciclos, la burocracia, la inflación y la polarización; no presenta a los pueblos originarios como enemigos.

S13. El usuario pidió “agregaria un mini jefe y el jefe final a cada epoca” y propuso este orden:
- Nivel 2: “explorador, conquistador”
- Nivel 3: “capitan, virrey”
- Nivel 4: “juan manuel de rosas, juan lavalle”
- Nivel 5: “Bartolomé Mitre, Domingo Faustino Sarmiento”
- Nivel 6: “embudo exportador, Julio Argentino Roca”
- Nivel 7: “Hipólito Yrigoyen, El Tanque del 30”
- Nivel 8: “urna de voto, El Contador de Votos”
- Nivel 9: “descamisado tocando el bombo, juan domigo peron”
- Nivel 10: “cristina kirchner, milei”
The selected design preserves these recognizable references, gives each boss a distinct attack pattern, treats historical violence carefully, and frames the final contemporary conflict as a “Grieta” encounter rather than a partisan victory. Level 1 still receives a miniboss and final boss.

S14. “deberiamos poder correrlo online, se puede correr en github?” The app must remain deployable as a static site; GitHub Pages is the selected hosting recommendation, not permission to push or publish.

## Tasks

T1 — S1, S7, S9: Establish the browser game shell, authored pixel-art presentation, home/character-select/instructions/pause/terminal screens, and a playable first-level movement/combat slice. Route: inline. Status: done. Commits: `f40d394` (feature spec), `2339eb0` (playable slice).
T2 — S2, S3, S4: Implement three distinct selectable characters, movement/animation, collisions, lives/invulnerability/checkpoints, five weapons, and three power-up types. Route: inline. Status: done. Commit: `3b81fce`.
T3 — S5, S6, S12, S13: Implement the ten themed levels, escalating mechanics, at least eight distinct enemy behaviors, one miniboss and one final boss per era, and a three-phase final encounter. Route: inline. Status: done. Commits: `722fdd1` (catalog), `5f8216c` (runtime), `2105b36` (initial balance), `d6cb091` (jump/pickup balance), `eab8169` (trench immunity).
T4 — S7, S8, S10: Complete HUD, local ranking, original synthesized retro music/SFX and mute control; add feasible bonus features without delaying core completeness. Route: inline. Status: done. Commit: `6577fc9`.
T5 — S9, S11, S14: Verify full completion in-browser, keep the static app GitHub Pages-compatible, document controls/technologies/AI tools and Pages setup, and record development time; publish only with explicit owner authorization. Route: inline. Status: done. Published at `https://github.com/oniricosistemas/argentinidad` and `https://oniricosistemas.github.io/argentinidad/`.

## Log

L1. Original request, verbatim:

> vamos a participar en una competencia para hacer videos juegos, las consignas son las siguientes:
> La idea es que todos partamos de las mismas consignas, pero que cada uno le dé su propia identidad.
>
> ## 📋 Consignas obligatorias
>
> ### 1. Estilo de juego
> - Videojuego 2D de desplazamiento lateral (Run & Gun).
> - Estética retro, pixel art de 8 o 16 bits.
> - Ambientación, personajes y universo originales.
> - Jugable desde el navegador.
>
> ### 2. Personajes
> - Mínimo **3 personajes seleccionables**.
> - Cada personaje debe tener habilidades, atributos y apariencia diferentes.
> - Animaciones de movimiento, salto, disparo, daño y muerte.
>
> ### 3. Mecánicas
> - Correr, saltar y agacharse.
> - Disparar en múltiples direcciones.
> - Plataformas y obstáculos.
> - Sistema de colisiones.
> - Tres vidas por partida.
> - Invulnerabilidad temporal al recibir daño.
> - Checkpoints.
>
> ### 4. Armas y potenciadores
> Como mínimo, cinco tipos de armas:
>
> - 🔫 Disparo convencional.
> - 💥 Disparo múltiple.
> - ⚡ Láser.
> - 🔥 Lanzallamas.
> - 🚀 Lanzacohetes.
>
> Además, deberán existir potenciadores de velocidad, protección y vidas adicionales.
>
> ### 5. Los 10 niveles
>
> Cada nivel debe tener una ambientación diferente y agregar alguna dificultad o mecánica nueva.
>
> | Nivel | Ambientación sugerida | Desafío |
> |---|---|---|
> | 1 | Selva | Introducción y combate básico |
> | 2 | Ciudad destruida | Enemigos desde edificios |
> | 3 | Cavernas | Plataformas móviles |
> | 4 | Base militar | Trampas y torretas |
> | 5 | Desierto | Vehículos enemigos |
> | 6 | Montaña nevada | Superficies resbaladizas |
> | 7 | Fábrica | Cintas transportadoras |
> | 8 | Laboratorio | Enemigos mutantes |
> | 9 | Nave espacial | Gravedad reducida |
> | 10 | Fortaleza final | Combate definitivo |
>
> Las ambientaciones son orientativas. ¡Sean creativos!
>
> ### 6. Enemigos y jefes
> - Mínimo 8 tipos de enemigos con comportamientos diferentes.
> - Enemigos terrestres, voladores y a distancia.
> - **Un jefe al final de cada nivel.**
> - Cada jefe debe tener un patrón de ataque diferente.
> - El jefe final debe tener al menos tres fases.
>
> ### 7. Interfaz y experiencia
> - Pantalla de inicio.
> - Selector de personajes.
> - Instrucciones y controles.
> - HUD con vidas, arma, puntuación y nivel.
> - Menú de pausa.
> - Pantalla de Game Over.
> - Pantalla de victoria.
> - Ranking local de puntuaciones.
>
> ### 8. Sonido
> - Música de estilo retro.
> - Efectos de sonido para disparos, explosiones, saltos y daño.
> - Música especial para los jefes.
> - Posibilidad de silenciar el juego.
>
> ## 🛠️ Reglas técnicas
>
> - Pueden utilizar cualquier lenguaje, framework o motor.
> - Pueden utilizar cualquier inteligencia artificial o agente de programación.
> - Pueden generar sus propios recursos gráficos y sonoros con IA.
> - No se permite descargar un juego terminado y modificarlo.
> - No se permite copiar personajes, mapas, música ni recursos originales de otros videojuegos.
> - El juego debe ser completamente funcional y poder terminarse.
>
> ## ⭐ Puntos extra
>
> - Multijugador cooperativo local.
> - Compatibilidad con joystick.
> - Compatibilidad con dispositivos móviles.
> - Escenarios destructibles.
> - Secretos y niveles ocultos.
> - Sistema de logros.
> - Cinemáticas e historia.
> - Código Konami con alguna sorpresa original. 👀
>
> ## 🏆 Criterios de evaluación
>
> | Criterio | Puntos |
> |---|---:|
> | Jugabilidad y diversión | 30 |
> | Cumplimiento de las consignas | 20 |
> | Creatividad y originalidad | 15 |
> | Diseño visual y animaciones | 15 |
> | Calidad técnica y rendimiento | 10 |
> | Música y efectos de sonido | 10 |
> | **Total** | **100** |
>
> ## 📦 Entrega
>
> Cada participante deberá compartir:
>
> - Nombre del videojuego.
> - Enlace para jugar directamente desde el navegador.
> - Repositorio de GitHub.
> - Tecnologías utilizadas.
> - Herramientas de IA utilizadas.
> - Tiempo de desarrollo.
>
> ---
>
> **Y recuerden algo: no estamos compitiendo para ver quién escribe más código, quién tiene la mejor IA o quién genera más tokens. Estamos compitiendo para ver quién es capaz de hacer el mejor VIDEOJUEGO.**
>
> Si lo juego, pierdo las tres vidas y quiero volver a empezar, hicieron las cosas bien.
>
> ¡QUE EMPIECE LA COMPETENCIA! 🔥
> Me gustaría usar como tema central la historia argentina, le pedi a google que me resuma la historia argentina en 10 épocas (cada una un nivel) y me devolvio esto:
>
> 1. Etapa Precolombina (Hasta 1516)
>
> Antes de la llegada de los europeos, el territorio estaba habitado por diversos pueblos originarios con distintos grados de desarrollo. En el noroeste destacaron culturas sedentarias y agrícolas influenciadas por el Imperio Inca (como los diaguitas), mientras que en la llanura pampeana, el Chaco y la Patagonia predominaron pueblos cazadores-recolectores nómades (como los querandíes, tehuelches y wichís).
>
> 2. Conquista y Época Colonial (1516–1810)
>
> Comienza con la llegada de los exploradores españoles al Río de la Plata y la fundación de las primeras ciudades. Durante casi tres siglos, el territorio formó parte del Imperio Español, primero bajo el Virreinato del Perú y, desde 1776, como el Virreinato del Río de la Plata, con capital en Buenos Aires, lo que impulsó el comercio y el crecimiento de la región.
>
> 3. Revolución e Independencia (1810–1820)
>
> Iniciada con la Revolución de Mayo de 1810, esta etapa estuvo marcada por las guerras contra las fuerzas realistas para asegurar la emancipación, lideradas por figuras como Manuel Belgrano y José de San Martín. El hito central fue la Declaración de la Independencia en Tucumán el 9 de julio de 1816.
>
> 4. Autonomías Provinciales y Guerras Civiles (1820–1852)
>
> Tras la caída del poder central en 1820, el país se fragmentó en provincias autónomas enfrentadas por dos modelos de país: unitarios (centralistas) y federales (defensores de las autonomías provinciales). Gran parte de este período estuvo dominado por la figura de Juan Manuel de Rosas, gobernador de Buenos Aires, quien ejerció un fuerte control político y económico hasta su derrota en la batalla de Caseros.
>
> 5. Organización Nacional (1852–1880)
>
> Se sentaron las bases institucionales del Estado argentino moderno. Comenzó con la sanción de la Constitución Nacional en 1853 y continuó con las presidencias históricas de Bartolomé Mitre, Domingo Faustino Sarmiento y Nicolás Avellaneda. Durante estos años se unificó el territorio, se creó el ejército nacional, se impulsó la educación pública y culminó con la federalización de la ciudad de Buenos Aires en 1880.
>
> 6. La República Conservadora y el Modelo Agroexportador (1880–1916)
>
> Conocida como la etapa de la "Generación del 80" y liderada por figuras como Julio Argentino Roca, se caracterizó por un régimen político oligárquico (con fraude electoral) y un enorme crecimiento económico basado en la exportación de carnes y cereales. Fue la época de la gran inmigración europea, que transformó por completo la sociedad y la cultura argentina.
>
> 7. Los Primeros Gobiernos Radicales (1916–1930)
>
> Gracias a la Ley Sáenz Peña (1912), que estableció el voto secreto, universal y obligatorio (para hombres), la Unión Cívica Radical llegó al poder con Hipólito Yrigoyen. Esta etapa representó el ascenso de los sectores medios a la política y estuvo marcada por reformas sociales y universitarias, interrumpidas por el impacto de la crisis económica mundial de 1929.
>
> 8. La "Década Infame" y la Inestabilidad Institucional (1930–1943)
>
> El golpe de Estado de 1930 inauguró un ciclo de interrupciones democráticas en el siglo XX. Este período se caracterizó por el regreso de los sectores conservadores al poder mediante el fraude electoral ("fraude patriótico"), la corrupción administrativa y un proceso de industrialización por sustitución de importaciones provocado por la crisis internacional.
>
> 9. El Peronismo y la Era de Golpes y Proscripciones (1943–1983)
>
> Tras el golpe de 1943 emergió la figura de Juan Domingo Perón, elegido presidente en 1946. El peronismo transformó el país mediante la ampliación de derechos laborales, el voto femenino y un fuerte rol del Estado. Tras su derrocamiento en 1955, se abrió una etapa de profunda polarización e inestabilidad, con alternancia entre gobiernos civiles débiles (con el peronismo proscripto) y dictaduras militares, que alcanzó su punto más oscuro con el terrorismo de Estado de la última dictadura (1976–1983) y la Guerra de Malvinas (1982).
>
> 10. La Recuperación Democrática y el Siglo XXI (1983–Actualidad)
>
> Iniciada con la presidencia de Raúl Alfonsín en 1983 y el histórico Juicio a las Juntas, esta etapa consolidó el sistema democrático más largo de la historia argentina. A lo largo de estas décadas, el país atravesó profundos vaivenes económicos y sociales —como las reformas neoliberales de los años 90, la grave crisis de 2001, el ciclo de gobiernos kirchneristas y las posteriores alternancias políticas— manteniendo la institucionalidad democrática. Especial enfasis en kirchneristas y libertarios (milei)

L2. User revision, verbatim: “me gusta, pero haria algunos cambios
1-  agregaria un mini jefe y el jefe final a cada epoca
nivel 2: explorador, conquistador
nivel 3: capitan, virrey
nivel 4: juan manuel de rosas, juan lavalle
nivel 5: Bartolomé Mitre, Domingo Faustino Sarmiento
nivel 6: embudo exportador, Julio Argentino Roca
nivel 7: Hipólito Yrigoyen, El Tanque del 30
nivel 8: urna de voto, El Contador de Votos
nivel 9: descamisado tocando el bombo, juan domigo peron
nivel 10: cristina kirchner, milei”

L3. “perfecto! arranquemos”

L4. “la caperta es juego-gs”

L5. T1 started. The initial Engram mirror save succeeded, but the available `mem_update` calls rejected the attempted status refresh as an invalid content/find-replace combination; the local task file is canonical and the mirror is pending resynchronization. Node.js v22.23.5 and npm 10.9.9 are available; the target folder was empty before this feature.

L6. T1 checks: `npm test` passed 3/3; `node --check` passed for all `src/*.js`. Chrome DevTools loaded the page at `http://127.0.0.1:4174` with no console errors and only local requests (200/304); browser flow verified title, controls, three-card selection, run, movement, firing/score, pause/resume, enemy clears and victory. The generic browser tool could not spawn its Windows executable; DevTools MCP provided browser validation. Port 4173 was already occupied, so the session used 4174 without touching the existing process. Independent verifier delegate was unavailable after DNS failure (`EAI_AGAIN opencode.ai`); parent performed the functional verification. The `gentle-ai` CLI is not installed (`command not found`), so review-mode status could not be queried. Risk: none — this starts in an empty repository and adds no consumed contracts.

L7. T1 closed on commit `2339eb0`; Chrome DevTools also confirmed that losing all three lives exposes the Game Over screen. Functional browser verification is parent-performed; independent verifier remains unavailable. Engram mirror remains pending because `mem_update` rejected the attempted refreshes; resynchronize from this canonical file when the update route is available.

L8. User clarified online delivery, verbatim: “una consulta.... nunca preguntaste donde lo vamos a correr, deberiamos poder correrlo online, se puede correr en github?” GitHub Pages is selected as the static-hosting target; no push, Pages activation or publication is authorized.

L9. T2 implementation: added character/combat/mechanics tests first; observed RED for the missing combat module and later the missing shield-hit resolver. Implemented the five weapon patterns, timed speed/protection, extra-life cap, directional firing, collision/invulnerability/respawn, checkpoints, and procedural player animation. Deterministic suite passes 10/10; unit tests cover weapon direction vectors, timed power-up effects, shield absorption and checkpoint advancement. Browser verified weapon switches/pickups, speed pickup, extra life, damage/Game Over/restart, checkpoint toast and respawn (life count fell while returning to the lit checkpoint marker); the reloaded app had no console errors or non-local resource requests. Risk: none — all changed mechanics are newly introduced in this empty app; no pre-existing consumers/contracts.

L10. T2 closed on commit `3b81fce`. Native ASSESS of the committed slice returned risk `medium` for `executable_change`, 492 changed lines, `reviewDue: false` (`under_budget`), and no independent verifier required; the full 10-test suite and browser smoke passed. The CLI mode-status command remains unavailable; native assessment is the available evidence. T3 is now in progress. Engram mirror remains pending; local task file is canonical.

L11. T3 data tests cover ten unique eras/mechanics, the agreed mini/final-boss roster, 20 distinct boss pattern IDs, ten enemy behaviors, vehicle mappings for levels 6–7, and three phases for the finale. Browser playthrough defeated Level 1's Cronófago and Brújula Rota, advanced to Level 2 with carried score, and exposed/fixed a control bug where score HUD refresh cleared held inputs. A second playthrough confirmed continuous movement/fire through multiple kills and the Level 1 → Level 2 transition after both bosses, even with an optional normal enemy left alive. `npm test` passes 16/16, all `src/*.js` pass `node --check`, `git diff --check` passes, and the reloaded page has no console errors or non-local resource requests. Vehicle sprites are implemented; Level 6/7 were not separately played end-to-end.

L12. T3 closed on commits `722fdd1` and `5f8216c`. Native ASSESS of the runtime slice returned risk `medium` for `executable_change`, 412 changed lines, `reviewDue: false` (`under_budget`), with no separate verifier required. Risk: none per Task Size list — no existing contracts/shared commands or persistence are changed; functional and data checks cover this new game logic. T4 is now in progress. Engram mirror remains pending; local task file is canonical.

L13. T4: added local top-10 score persistence with invalid-storage fallback, ranking screen, boss health/name HUD, Web Audio generated chiptune/SFX with user-gesture start/mute/pause and boss-mode sequence, responsive touch buttons, Gamepad polling, and a Konami surprise (+life/+1983 points). `npm test` passes 20/20; browser verified ranking screen, sound toggle UI, mobile 390×844 touch controls/pointer flow, pause/resume, the Konami reward, boss bar updates/hide, and no console errors. Actual gamepad hardware and audible output were not independently observed. No cloud/server upload; score data stays in browser storage. Risk: none — no credentials or pre-existing data contracts are touched.

L14. T4 closed on commit `6577fc9`. Native ASSESS of the committed slice returned risk `medium` for `executable_change`, 442 changed lines, `reviewDue: false` (`under_budget`), with no separate verifier required. The gamepad API path is implemented but no physical controller was available for hands-on testing. T5 is now in progress; public deployment remains unauthorized.

L15. T5 browser play exposed a balance issue in Level 2: after reaching its final boss with one remaining life under continuous movement/fire, the run ended shortly afterward. Level 1 remains completable. Reopening T3 to reduce enemy/boss pressure while retaining distinct patterns; no feature scope change. Engram mirror remains pending; local task file is canonical.

L16. T3 tuning regression RED: browser Level 2 reached the final boss with one remaining life and ended in Game Over shortly afterward. Added unit tests for a larger player recovery window, slower boss cadence/projectiles, reduced ordinary-boss HP, jump evasion and midair pickup reach. Applied the final tuning (4.5s invulnerability, 4s boss cadence, projectile speeds 45/42, 55% HP for ordinary bosses, final boss unchanged) and verified helper tests GREEN.

L17. Before the final pickup/jump fix, browser replays reached Level 2's final boss but died during continuous-input play. This prompted the ground-jump collision and midair-pickup changes; the full ten-level playthrough remained unverified at that point.

L18. T3 phase/balance work is committed in `2105b36`; its native assessment was medium/under-budget with no review due. The later jump/pickup follow-up is still pending its own commit.

L19. T5 final evidence: README documents local run, controls, technologies/AI, static GitHub Pages setup and explicitly notes no remote/publication. Final suite passes 22/22; the static page loads on a mobile touch viewport with no console errors and only localhost requests. Browser tests demonstrated title/selector/help/ranking, mute toggle, Konami reward, boss HUD, and Level 1→2 progression. A full ten-level browser playthrough was not completed; one continuous-input attempt reached Game Over at the Level 2 final boss. No GitHub remote is configured, and no push/publication is authorized; the public play URL and exact development time remain pending.

L20. After ground-only collision and expanded jump pickup reach, browser challenge used jump/dodge and strategic Konami bonus: Level 1 bosses were defeated, Level 2's miniboss and final boss were defeated, and the player advanced to Level 3 with two lives. This is representative finishability evidence, but not a full ten-level playthrough.

L21. T3 closed on `d6cb091`. The 24-test suite, JavaScript syntax checks, and diff checks pass. Native ASSESS returned risk `medium` for `executable_change`, 76 changed lines, `reviewDue: false` (`under_budget`), with no separate verifier required. Full ten-level browser playthrough remains explicitly pending in T5.

L22. T5/T3 follow-up: the full browser marathon using jump/dodge, weapon pickups and the in-game Konami bonus reached victory through all 10 levels (victory score 38,780) and persisted the score to the local ranking. The Level 4 trench bug was reproduced and fixed: hazard damage now respects player invulnerability and its own cooldown (new unit test). The victory panel was corrected from the old first-stage copy to the final-era victory message with final score and a Ranking shortcut. `npm test` passes 25/25; `node --check` and `git diff --check` pass. A no-Konami difficulty review is recommended but not required for completion evidence. Public URL and GitHub repository remain blocked on the owner's authorization and a remote.

L23. T3 follow-up finalized in `eab8169`. Native ASSESS returned risk `medium` for `executable_change`, 98 changed lines, `reviewDue: false` (`under_budget`), with no separate verifier required. T5 local verification is complete; only publishing remains blocked.

L24. The owner explicitly authorized publishing and requested a repository named `argentinidad` (not `juego-gs`). Created public GitHub repository `oniricosistemas/argentinidad`, pushed the complete `main` branch, enabled GitHub Pages from `main` root. Public URL: `https://oniricosistemas.github.io/argentinidad/`. README updated with repository, play URL, and development-time estimate.
