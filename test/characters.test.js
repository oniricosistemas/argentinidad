import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS } from '../src/characters.js';
import { drawHeroSprite } from '../src/renderer.js';

test('three original playable characters have distinguishable attributes and appearance', () => {
  assert.equal(CHARACTERS.length, 3);
  assert.equal(new Set(CHARACTERS.map((hero) => hero.id)).size, 3);
  assert.equal(new Set(CHARACTERS.map((hero) => hero.color)).size, 3);
  assert.equal(new Set(CHARACTERS.map((hero) => `${hero.speed}/${hero.jump}`)).size, 3);
  for (const hero of CHARACTERS) {
    assert.ok(hero.visual?.silhouette, `${hero.id} should define a readable silhouette`);
    assert.ok(hero.visual?.headgear, `${hero.id} should have a distinctive head shape`);
    assert.ok(hero.visual?.backGear, `${hero.id} should carry recognizable equipment`);
    assert.ok(hero.visual?.accent, `${hero.id} should define a highlight color`);
  }
  assert.equal(new Set(CHARACTERS.map((hero) => hero.visual.silhouette)).size, 3);
  assert.equal(new Set(CHARACTERS.map((hero) => hero.visual.headgear)).size, 3);
  assert.equal(new Set(CHARACTERS.map((hero) => hero.visual.backGear)).size, 3);
});

function renderHero(hero) {
  const pixels = [];
  const ctx = {
    currentFill: '#000000',
    set fillStyle(value) { this.currentFill = value; },
    get fillStyle() { return this.currentFill; },
    fillRect(x, y, width, height) { pixels.push([this.currentFill, x, y, width, height]); },
    strokeRect() {}, save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
  };
  drawHeroSprite(ctx, hero, {
    x: 40, y: 80, w: 12, h: 21, facing: 1, onGround: true, animTime: 0,
    crouching: false, dying: false, invulnerable: 0, shotFlash: 0,
  }, 0, 100);
  return pixels;
}

test('gameplay sprites paint each hero’s visual signature and distinct pixels', () => {
  const renders = CHARACTERS.map((hero) => renderHero(hero));
  for (const [index, hero] of CHARACTERS.entries()) {
    const colors = new Set(renders[index].map(([color]) => color));
    assert.ok(colors.has(hero.visual.accent), `${hero.id} should paint its accent gear`);
    assert.ok(colors.has(hero.visual.skin), `${hero.id} should paint its own skin tone`);
    assert.ok(colors.has(hero.visual.hair), `${hero.id} should paint its hair/headgear`);
    assert.ok(renders[index].length > 40, `${hero.id} should have enough pixel detail`);
  }
  assert.equal(new Set(renders.map((pixels) => JSON.stringify(pixels))).size, CHARACTERS.length);
});
