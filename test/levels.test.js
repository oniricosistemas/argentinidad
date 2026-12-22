import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, nextLevelIndex, canExitStage, bossPhaseAtHealth } from '../src/levels.js';

const agreedBosses = [
  ['El Cronófago', 'La Brújula Rota'],
  ['El Explorador', 'El Conquistador'],
  ['El Capitán Realista', 'El Virrey'],
  ['Juan Manuel de Rosas', 'Juan Lavalle'],
  ['Bartolomé Mitre', 'Domingo Faustino Sarmiento'],
  ['El Embudo Exportador', 'Julio Argentino Roca'],
  ['Hipólito Yrigoyen', 'El Tanque del 30'],
  ['La Urna de Voto', 'El Contador de Votos'],
  ['El Bombo Inagotable', 'Juan Domingo Perón'],
  ['Cristina Kirchner', 'Javier Milei'],
];

test('ten original eras have distinct themes and escalating mechanics', () => {
  assert.equal(LEVELS.length, 10);
  assert.equal(new Set(LEVELS.map((level) => level.id)).size, 10);
  assert.equal(new Set(LEVELS.map((level) => level.theme)).size, 10);
  assert.equal(new Set(LEVELS.map((level) => level.mechanic.id)).size, 10);
  LEVELS.forEach((level, index) => {
    assert.deepEqual([level.miniBoss.name, level.boss.name], agreedBosses[index]);
    assert.ok(level.name && level.era && level.palette && level.enemyTypes.length > 0);
    assert.ok(level.description && level.description.length > 40);
    assert.ok(level.mechanic.label);
  });
});

test('every miniboss and boss has a distinct attack pattern; the last boss has three phases', () => {
  const patterns = LEVELS.flatMap((level) => [level.miniBoss.pattern, level.boss.pattern]);
  assert.equal(new Set(patterns).size, 20);
  assert.equal(LEVELS[9].boss.phases.length, 3);
});

test('a level exit requires its miniboss and final boss, but not every optional enemy', () => {
  const bosses = [{ alive: false }, { alive: false }];
  assert.equal(canExitStage(1267, 1320, bosses), false);
  assert.equal(canExitStage(1268, 1320, bosses), true);
  assert.equal(canExitStage(1320, 1320, [{ alive: false }, { alive: true }]), false);
});

test('the final boss advances through its three distinct phases as health falls', () => {
  const boss = LEVELS[9].boss;
  assert.equal(bossPhaseAtHealth(boss, 30).name, 'Atril de ecos');
  assert.equal(bossPhaseAtHealth(boss, 20).name, 'Motosierra de neón');
  assert.equal(bossPhaseAtHealth(boss, 10).name, 'El péndulo');
});

test('level progression advances through all ten eras and stops after the finale', () => {
  assert.equal(nextLevelIndex(0), 1);
  assert.equal(nextLevelIndex(8), 9);
  assert.equal(nextLevelIndex(9), null);
});
