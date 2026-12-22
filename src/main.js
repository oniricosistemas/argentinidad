import { CHARACTERS } from './characters.js';
import { AudioSystem } from './audio.js';
import { Game } from './game.js';
import { createInitialState, transition } from './state.js';
import { readScores, recordScore } from './scoreboard.js';

const $ = (selector) => document.querySelector(selector);
const canvas = $('#game-canvas');
const layer = $('#screen-layer');
const hud = $('#hud');
let state = createInitialState();
let soundEnabled = false;
let currentLives = 3;
let messageTimer = 0;
let bossHudTimer = 0;
const audio = new AudioSystem();

const game = new Game(canvas, {
  onScore: (score) => { state = transition(state, { type: 'SET_SCORE', score }); syncUI(); },
  onPauseRequest: () => togglePause(),
  onLevelChange: (level, index) => { $('#hud-level').textContent = `NIVEL ${String(index + 1).padStart(2, '0')} · ${level.name.toUpperCase()}`; $('#boss-hud').hidden = true; audio.setMusicMode('level'); showMessage(level.name); },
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

function buildHeroCards() {
  const grid = $('#hero-grid');
  grid.replaceChildren(...CHARACTERS.map((hero, index) => {
    const button = document.createElement('button');
    button.className = 'hero-card';
    button.type = 'button';
    button.style.setProperty('--hero-color', hero.color);
    button.setAttribute('aria-pressed', String(index === state.selectedHero));
    button.innerHTML = `<span class="hero-avatar" aria-hidden="true">${hero.name[0]}</span><strong>${hero.name}</strong><small>${hero.trait}</small><p>${hero.description}</p>`;
    button.addEventListener('click', () => {
      state = transition(state, { type: 'SELECT_HERO', index });
      buildHeroCards();
    });
    return button;
  }));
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

function syncUI() {
  for (const panel of layer.querySelectorAll('[data-screen]')) panel.hidden = panel.dataset.screen !== state.screen;
  const inGame = ['playing', 'paused'].includes(state.screen);
  if (!inGame) { hideMessage(); $('#boss-hud').hidden = true; }
  layer.hidden = state.screen === 'playing';
  hud.hidden = !inGame;
  $('#hud-score').textContent = `PUNTAJE · ${String(state.score).padStart(6, '0')}`;
  updateLives();
  if (state.screen === 'select') buildHeroCards();
  if (state.screen === 'ranking') renderRanking();
}

$('#start-button').addEventListener('click', () => { state = transition(state, { type: 'OPEN_SELECT' }); syncUI(); });
$('#help-button').addEventListener('click', () => { state = transition(state, { type: 'OPEN_HELP' }); syncUI(); });
$('#ranking-button').addEventListener('click', () => { state = transition(state, { type: 'OPEN_RANKING' }); syncUI(); });
$('#ranking-back').addEventListener('click', () => { state = transition(state, { type: 'RETURN_TITLE' }); syncUI(); });
$('#select-back').addEventListener('click', () => { state = transition(state, { type: 'RETURN_TITLE' }); syncUI(); });
$('#help-back').addEventListener('click', () => { state = transition(state, { type: 'RETURN_TITLE' }); syncUI(); });
$('#confirm-hero').addEventListener('click', () => {
  state = transition(state, { type: 'START_RUN' });
  audio.setPaused(false);
  currentLives = 3;
  updateLives();
  const hero = CHARACTERS[state.selectedHero];
  $('#hud-weapon').textContent = 'ARMA 1 · CONVENCIONAL';
  game.start(hero);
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
  if (event.code === 'Escape') togglePause();
});

const KONAMI_CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'];
let konamiIndex = 0;
window.addEventListener('keydown', (event) => {
  konamiIndex = event.code === KONAMI_CODE[konamiIndex] ? konamiIndex + 1 : (event.code === KONAMI_CODE[0] ? 1 : 0);
  if (konamiIndex < KONAMI_CODE.length) return;
  konamiIndex = 0;
  if (state.screen === 'playing') game.applySecretCode();
  else showMessage('CÓDIGO CRIOLLO: GUARDÁ TU PUNTUACIÓN');
});

buildHeroCards();
bindTouchControls();
syncUI();
