import { CHARACTERS } from './characters.js';
import { AudioSystem } from './audio.js';
import { Game } from './game.js';
import { LEVELS } from './levels.js';
import { STORY_CHAPTERS, storyChapter } from './story.js';
import { createInitialState, transition } from './state.js';
import { readScores, recordScore } from './scoreboard.js';
import { drawHeroPortrait, drawStoryArtwork } from './renderer.js';
import { drawHeroSelectorPreview, HERO_SELECTOR_CANVAS, onHeroSheetReady } from './hero-art.js';

const $ = (selector) => document.querySelector(selector);
const canvas = $('#game-canvas');
const layer = $('#screen-layer');
const hud = $('#hud');
const storyCanvas = $('#story-canvas');
const storyCtx = storyCanvas.getContext('2d');
let state = createInitialState();
let soundEnabled = false;
let currentLives = 3;
let messageTimer = 0;
let bossHudTimer = 0;
let storyIndex = 0;
let appReady = false;
const audio = new AudioSystem();

const game = new Game(canvas, {
  onScore: (score) => { state = transition(state, { type: 'SET_SCORE', score }); syncUI(); },
  onPauseRequest: () => togglePause(),
  onLevelChange: (level, index) => {
    $('#hud-level').textContent = `NIVEL ${String(index + 1).padStart(2, '0')} · ${level.name.toUpperCase()}`;
    $('#boss-hud').hidden = true;
    audio.setMusicMode('level');
    if (appReady) showLevelIntro(index);
  },
  onBossWarning: (name) => {
    window.clearTimeout(bossHudTimer);
    $('#boss-hud').hidden = false;
    $('#boss-name').textContent = name.toUpperCase();
    $('#boss-health').style.width = '100%';
    audio.setMusicMode('boss');
    showMessage(`JEFE: ${name}`);
  },
  onBossState: ({ name, hp, maxHp, phase }) => {
    const percentage = Math.max(0, Math.min(100, (hp / maxHp) * 100));
    $('#boss-hud').hidden = false;
    $('#boss-name').textContent = phase && phase !== name ? `${name.toUpperCase()} · ${phase.toUpperCase()}` : name.toUpperCase();
    $('#boss-health').style.width = `${percentage}%`;
    $('.boss-bar').setAttribute('aria-valuenow', String(Math.round(percentage)));
  },
  onBossDefeated: (name) => {
    audio.setMusicMode('level');
    showMessage(`${name} SUPERADO`);
    window.clearTimeout(bossHudTimer);
    bossHudTimer = window.setTimeout(() => { $('#boss-hud').hidden = true; }, 1200);
  },
  onLives: (lives) => { currentLives = lives; updateLives(); },
  onWeapon: (weapon, index) => { $('#hud-weapon').textContent = `ARMA ${index + 1} · ${weapon.name.toUpperCase()}`; },
  onPowerUp: (message) => showMessage(message),
  onCheckpoint: (number) => showMessage(`PUNTO DE CONTROL ${number}`),
  onGameOver: () => { persistScore(state.score); audio.setPaused(true); state = transition(state, { type: 'GAME_OVER' }); syncUI(); },
  onVictory: (score) => { persistScore(score); audio.setPaused(true); state = transition(state, { type: 'WIN' }); state = transition(state, { type: 'SET_SCORE', score }); $('#victory-score').textContent = String(score).padStart(6, '0'); syncUI(); },
  onSound: (name) => audio.playEffect(name),
});
appReady = true;

function drawHeroCardPortrait(canvas, hero) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  if (drawHeroSelectorPreview(ctx, hero)) return true;
  drawHeroPortrait(ctx, hero, 0);
  return false;
}

function refreshHeroCardPortraits() {
  for (const button of document.querySelectorAll('.hero-card')) {
    const hero = CHARACTERS.find((candidate) => candidate.id === button.dataset.hero);
    const portrait = button.querySelector('.hero-portrait');
    if (hero && portrait) drawHeroCardPortrait(portrait, hero);
  }
}

function buildHeroCards() {
  const grid = $('#hero-grid');
  grid.replaceChildren(...CHARACTERS.map((hero, index) => {
    const selected = index === state.selectedHero;
    const button = document.createElement('button');
    button.className = `hero-card${selected ? ' selected' : ''}`;
    button.type = 'button';
    button.dataset.hero = hero.id;
    button.style.setProperty('--hero-color', hero.color);
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', `${hero.name}, ${hero.trait}${selected ? ', seleccionado' : ''}`);
    const portrait = document.createElement('canvas');
    portrait.className = 'hero-portrait';
    portrait.width = HERO_SELECTOR_CANVAS.width;
    portrait.height = HERO_SELECTOR_CANVAS.height;
    portrait.setAttribute('aria-hidden', 'true');
    drawHeroCardPortrait(portrait, hero);
    const info = document.createElement('span');
    info.innerHTML = `<strong>${hero.name}</strong><small>${hero.role} · ${hero.trait}</small><p>${hero.description}</p>`;
    const stats = document.createElement('span');
    stats.className = 'hero-stats';
    const speed = Math.round(Math.min(100, (hero.speed / 1.25) * 100));
    const jump = Math.round(Math.min(100, (hero.jump / 1.3) * 100));
    stats.innerHTML = `<span class="hero-stat"><span>VELOCIDAD</span><span class="stat-bar"><span style="width:${speed}%"></span></span></span><span class="hero-stat"><span>SALTO</span><span class="stat-bar"><span style="width:${jump}%"></span></span></span>`;
    button.append(portrait, info, stats);
    button.addEventListener('click', () => selectHero(index));
    return button;
  }));
  const hero = CHARACTERS[state.selectedHero];
  $('#selected-hero-name').textContent = hero.name.split(' ')[0].toUpperCase();
}

function selectHero(index) {
  state = transition(state, { type: 'SELECT_HERO', index });
  buildHeroCards();
  game.emit('power');
}

function showMessage(message) {
  const element = $('#hud-message');
  element.textContent = message;
  element.classList.add('visible');
  window.clearTimeout(messageTimer);
  messageTimer = window.setTimeout(() => element.classList.remove('visible'), 1500);
}

function hideMessage() {
  const element = $('#hud-message');
  window.clearTimeout(messageTimer);
  element.textContent = '';
  element.classList.remove('visible');
}

function scoreStorage() {
  try { return window.localStorage; } catch { return null; }
}

function persistScore(score) {
  if (score <= 0) return;
  recordScore(scoreStorage(), {
    name: CHARACTERS[state.selectedHero]?.name || 'Jugador',
    score,
    date: new Date().toISOString(),
  });
}

function renderRanking() {
  const list = $('#ranking-list');
  const empty = $('#ranking-empty');
  const entries = readScores(scoreStorage());
  empty.hidden = entries.length > 0;
  list.replaceChildren(...entries.map((entry) => {
    const row = document.createElement('li');
    const name = document.createElement('span');
    const score = document.createElement('span');
    name.textContent = entry.name;
    score.className = 'ranking-score';
    score.textContent = String(entry.score).padStart(6, '0');
    row.append(name, score);
    return row;
  }));
}

function updateLives() {
  $('#hud-lives').textContent = Array.from({ length: Math.max(0, currentLives) }, () => '♥').join(' ') || '—';
}

function renderStory() {
  const chapter = storyChapter(storyIndex);
  $('#story-kicker').textContent = chapter.kicker;
  $('#story-title').textContent = chapter.title;
  $('#story-text').textContent = chapter.text;
  $('#story-hint').textContent = chapter.hint;
  $('#story-step').textContent = `${String(storyIndex + 1).padStart(2, '0')} / ${String(STORY_CHAPTERS.length).padStart(2, '0')}`;
  $('#story-prev').disabled = storyIndex === 0;
  $('#story-next').hidden = storyIndex === STORY_CHAPTERS.length - 1;
  $('#story-start').hidden = storyIndex !== STORY_CHAPTERS.length - 1;
  drawStoryArtwork(storyCtx, storyIndex, performance.now());
}

function showLevelIntro(index) {
  const level = LEVELS[index];
  if (!level) return;
  state = transition(state, { type: 'SHOW_LEVEL_INTRO', level: index + 1 });
  $('#intro-count').textContent = `ÉPOCA ${String(index + 1).padStart(2, '0')} / ${String(LEVELS.length).padStart(2, '0')}`;
  $('#intro-era').textContent = level.era;
  $('#intro-name').textContent = level.name;
  $('#intro-description').textContent = level.description;
  $('#intro-mechanic').textContent = level.mechanic.label;
  $('#intro-bosses').textContent = `${level.miniBoss.name}  →  ${level.boss.name}`;
  game.setPaused(true);
  audio.setPaused(true);
  syncUI();
}

function openSelect() {
  state = transition(state, { type: 'RETURN_TITLE' });
  state = transition(state, { type: 'OPEN_SELECT' });
  syncUI();
}

function syncUI() {
  for (const panel of layer.querySelectorAll('[data-screen]')) panel.hidden = panel.dataset.screen !== state.screen;
  const inGame = ['playing', 'paused'].includes(state.screen);
  if (!inGame) { hideMessage(); $('#boss-hud').hidden = true; }
  layer.hidden = state.screen === 'playing';
  hud.hidden = !inGame;
  $('#hud-score').textContent = `PUNTUACIÓN · ${String(state.score).padStart(6, '0')}`;
  updateLives();
  if (state.screen === 'select') buildHeroCards();
  if (state.screen === 'ranking') renderRanking();
  if (state.screen === 'story') renderStory();
}

$('#start-button').addEventListener('click', () => { state = transition(state, { type: 'OPEN_SELECT' }); syncUI(); });
$('#help-button').addEventListener('click', () => { state = transition(state, { type: 'OPEN_HELP' }); syncUI(); });
$('#ranking-button').addEventListener('click', () => { state = transition(state, { type: 'OPEN_RANKING' }); syncUI(); });
$('#story-button').addEventListener('click', () => { storyIndex = 0; state = transition(state, { type: 'OPEN_STORY' }); syncUI(); });
$('#ranking-back').addEventListener('click', () => { state = transition(state, { type: 'RETURN_TITLE' }); syncUI(); });
$('#select-back').addEventListener('click', () => { state = transition(state, { type: 'RETURN_TITLE' }); syncUI(); });
$('#help-back').addEventListener('click', () => { state = transition(state, { type: 'RETURN_TITLE' }); syncUI(); });
$('#story-back').addEventListener('click', () => { state = transition(state, { type: 'RETURN_TITLE' }); syncUI(); });
$('#story-prev').addEventListener('click', () => { if (storyIndex > 0) { storyIndex -= 1; renderStory(); } });
$('#story-next').addEventListener('click', () => { if (storyIndex < STORY_CHAPTERS.length - 1) { storyIndex += 1; renderStory(); } });
$('#story-start').addEventListener('click', openSelect);
$('#confirm-hero').addEventListener('click', () => {
  state = transition(state, { type: 'START_RUN' });
  audio.setPaused(false);
  currentLives = 3;
  updateLives();
  const hero = CHARACTERS[state.selectedHero];
  $('#hud-weapon').textContent = 'ARMA 1 · CONVENCIONAL';
  game.start(hero);
  if (state.screen === 'intro') game.setPaused(true);
  syncUI();
});
$('#intro-continue').addEventListener('click', () => {
  if (state.screen !== 'intro') return;
  state = transition(state, { type: 'DISMISS_LEVEL_INTRO' });
  game.setPaused(false);
  audio.setPaused(false);
  syncUI();
});
$('#resume-button').addEventListener('click', () => { state = transition(state, { type: 'RESUME' }); game.setPaused(false); audio.setPaused(false); syncUI(); });
$('#pause-button').addEventListener('click', () => togglePause());
$('#pause-home').addEventListener('click', () => { game.stop(); audio.setPaused(true); state = transition(state, { type: 'RETURN_TITLE' }); syncUI(); });
$('#retry-button').addEventListener('click', () => { state = transition(state, { type: 'RETURN_TITLE' }); syncUI(); });
$('#victory-home').addEventListener('click', () => { state = transition(state, { type: 'RETURN_TITLE' }); syncUI(); });
$('#victory-ranking').addEventListener('click', () => { state = transition(state, { type: 'RETURN_TITLE' }); state = transition(state, { type: 'OPEN_RANKING' }); syncUI(); });
$('#sound-toggle').addEventListener('click', (event) => {
  soundEnabled = !soundEnabled;
  event.currentTarget.setAttribute('aria-pressed', String(soundEnabled));
  event.currentTarget.textContent = `♪ SONIDO: ${soundEnabled ? 'ON' : 'OFF'}`;
  void audio.setEnabled(soundEnabled).then(() => { if (soundEnabled) audio.playEffect('power'); });
});

function bindTouchControls() {
  for (const button of document.querySelectorAll('.touch-controls [data-control]')) {
    const code = button.dataset.control;
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      game.pressControl(code, true);
      try { button.setPointerCapture(event.pointerId); } catch { /* Optional on older browsers. */ }
    });
    const release = (event) => { event.preventDefault(); game.pressControl(code, false); };
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
  }
}

function togglePause() {
  if (state.screen === 'playing') { state = transition(state, { type: 'PAUSE' }); game.setPaused(true); audio.setPaused(true); }
  else if (state.screen === 'paused') { state = transition(state, { type: 'RESUME' }); game.setPaused(false); audio.setPaused(false); }
  else return;
  syncUI();
}

window.addEventListener('keydown', (event) => {
  if (event.code === 'Escape') { togglePause(); return; }
  if (state.screen === 'select' && (event.code === 'ArrowLeft' || event.code === 'ArrowRight')) {
    event.preventDefault();
    const delta = event.code === 'ArrowRight' ? 1 : -1;
    selectHero((state.selectedHero + delta + CHARACTERS.length) % CHARACTERS.length);
    return;
  }
  if (state.screen === 'intro' && (event.code === 'Enter' || event.code === 'Space')) {
    event.preventDefault();
    $('#intro-continue').click();
    return;
  }
  if (state.screen === 'story' && (event.code === 'ArrowLeft' || event.code === 'ArrowRight')) {
    event.preventDefault();
    const button = event.code === 'ArrowRight' ? $('#story-next') : $('#story-prev');
    if (!button.hidden && !button.disabled) button.click();
  }
});

const KONAMI_CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'];
let konamiIndex = 0;
window.addEventListener('keydown', (event) => {
  konamiIndex = event.code === KONAMI_CODE[konamiIndex] ? konamiIndex + 1 : (event.code === KONAMI_CODE[0] ? 1 : 0);
  if (konamiIndex < KONAMI_CODE.length) return;
  konamiIndex = 0;
  if (state.screen === 'playing') game.applySecretCode();
  else if (state.screen === 'title' || state.screen === 'select') showMessage('CÓDIGO CRIOLLO: GUARDÁ TU PUNTUACIÓN');
});

function animateBackdrop(time) {
  if (['title', 'select', 'help', 'ranking', 'story'].includes(state.screen)) game.drawTitleBackdrop(time);
  if (state.screen === 'story') drawStoryArtwork(storyCtx, storyIndex, time);
  requestAnimationFrame(animateBackdrop);
}

onHeroSheetReady(() => {
  if (state.screen === 'select') refreshHeroCardPortraits();
});
buildHeroCards();
bindTouchControls();
syncUI();
requestAnimationFrame(animateBackdrop);
