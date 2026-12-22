import { CHARACTERS } from './characters.js';
import { Game } from './game.js';
import { createInitialState, transition } from './state.js';

const $ = (selector) => document.querySelector(selector);
const canvas = $('#game-canvas');
const layer = $('#screen-layer');
const hud = $('#hud');
let state = createInitialState();
let soundEnabled = false;
let currentLives = 3;
let messageTimer = 0;

const game = new Game(canvas, {
  onScore: (score) => { state = transition(state, { type: 'SET_SCORE', score }); syncUI(); },
  onLevelChange: (level, index) => { $('#hud-level').textContent = `NIVEL ${String(index + 1).padStart(2, '0')} · ${level.name.toUpperCase()}`; showMessage(level.name); },
  onBossWarning: (name) => showMessage(`JEFE: ${name}`),
  onBossDefeated: (name) => showMessage(`${name} SUPERADO`),
  onLives: (lives) => { currentLives = lives; updateLives(); },
  onWeapon: (weapon, index) => { $('#hud-weapon').textContent = `ARMA ${index + 1} · ${weapon.name.toUpperCase()}`; },
  onPowerUp: (message) => showMessage(message),
  onCheckpoint: (number) => showMessage(`PUNTO DE CONTROL ${number}`),
  onGameOver: () => { state = transition(state, { type: 'GAME_OVER' }); syncUI(); },
  onVictory: (score) => { state = transition(state, { type: 'WIN' }); state = transition(state, { type: 'SET_SCORE', score }); syncUI(); },
  onSound: (name) => { if (soundEnabled) playTone(name); },
});

function playTone(name) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  if (!playTone.context) playTone.context = new AudioContext();
  const context = playTone.context;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const frequencies = { jump: 390, shot: 180, hit: 115, hurt: 85 };
  oscillator.type = name === 'shot' ? 'square' : 'triangle';
  oscillator.frequency.value = frequencies[name] || 240;
  gain.gain.setValueAtTime(0.055, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.09);
  oscillator.connect(gain); gain.connect(context.destination);
  oscillator.start(); oscillator.stop(context.currentTime + 0.09);
}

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

function updateLives() {
  $('#hud-lives').textContent = Array.from({ length: Math.max(0, currentLives) }, () => '♥').join(' ') || '—';
}

function syncUI() {
  for (const panel of layer.querySelectorAll('[data-screen]')) panel.hidden = panel.dataset.screen !== state.screen;
  const inGame = ['playing', 'paused'].includes(state.screen);
  if (!inGame) hideMessage();
  layer.hidden = state.screen === 'playing';
  hud.hidden = !inGame;
  $('#hud-score').textContent = `PUNTAJE · ${String(state.score).padStart(6, '0')}`;
  updateLives();
  if (state.screen === 'select') buildHeroCards();
}

$('#start-button').addEventListener('click', () => { state = transition(state, { type: 'OPEN_SELECT' }); syncUI(); });
$('#help-button').addEventListener('click', () => { state = transition(state, { type: 'OPEN_HELP' }); syncUI(); });
$('#select-back').addEventListener('click', () => { state = transition(state, { type: 'RETURN_TITLE' }); syncUI(); });
$('#help-back').addEventListener('click', () => { state = transition(state, { type: 'RETURN_TITLE' }); syncUI(); });
$('#confirm-hero').addEventListener('click', () => {
  state = transition(state, { type: 'START_RUN' });
  currentLives = 3;
  updateLives();
  const hero = CHARACTERS[state.selectedHero];
  $('#hud-weapon').textContent = 'ARMA 1 · CONVENCIONAL';
  game.start(hero);
  syncUI();
});
$('#resume-button').addEventListener('click', () => { state = transition(state, { type: 'RESUME' }); game.setPaused(false); syncUI(); });
$('#pause-home').addEventListener('click', () => { game.stop(); state = transition(state, { type: 'RETURN_TITLE' }); syncUI(); });
$('#retry-button').addEventListener('click', () => { state = transition(state, { type: 'RETURN_TITLE' }); syncUI(); });
$('#victory-home').addEventListener('click', () => { state = transition(state, { type: 'RETURN_TITLE' }); syncUI(); });
$('#sound-toggle').addEventListener('click', (event) => {
  soundEnabled = !soundEnabled;
  event.currentTarget.setAttribute('aria-pressed', String(soundEnabled));
  event.currentTarget.textContent = `♪ SONIDO: ${soundEnabled ? 'ON' : 'OFF'}`;
  if (soundEnabled) playTone('jump');
});

window.addEventListener('keydown', (event) => {
  if (event.code !== 'Escape') return;
  if (state.screen === 'playing') { state = transition(state, { type: 'PAUSE' }); game.setPaused(true); }
  else if (state.screen === 'paused') { state = transition(state, { type: 'RESUME' }); game.setPaused(false); }
  else return;
  syncUI();
});

buildHeroCards();
syncUI();
