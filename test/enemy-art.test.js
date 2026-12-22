import test from 'node:test';
import assert from 'node:assert/strict';
import { ENEMY_TYPES } from '../src/actors.js';
import {
  ENEMY_ART,
  ENEMY_ART_IDS,
  computeEnemyArtLayout,
  drawEnemyArtwork,
  getEnemyArt,
} from '../src/enemy-art.js';
import { drawEnemySprite } from '../src/renderer.js';

const EXPECTED_SIZES = {
  patrol: [22, 26],
  charger: [24, 24],
  flyer: [32, 20],
  sniper: [24, 28],
  hopper: [22, 24],
  turret: [26, 24],
  shield: [28, 26],
  mutant: [26, 24],
  paperwork: [24, 28],
  truck: [44, 24],
};

function findType(id) {
  const type = ENEMY_TYPES.find((entry) => entry.id === id);
  assert.ok(type, `roster type ${id} exists`);
  return type;
}

function makeEnemy(id, overrides = {}) {
  const type = findType(id);
  const isAir = type.kind === 'air';
  const w = type.width || (isAir ? 16 : 14);
  const h = type.height || (isAir ? 12 : 16);
  return {
    ...type,
    typeId: type.id,
    x: 120,
    y: 155 - h,
    w,
    h,
    phase: 0,
    facing: 1,
    ...overrides,
  };
}

function createRecordingContext() {
  const calls = [];
  let fillStyle = null;
  return {
    calls,
    ctx: {
      set fillStyle(value) { fillStyle = value; },
      get fillStyle() { return fillStyle; },
      fillRect(x, y, w, h) { calls.push({ color: fillStyle, x, y, w, h }); },
    },
  };
}

function createStrictContext() {
  const calls = [];
  let fillStyle = null;
  const ctx = new Proxy({}, {
    get(_, prop) {
      if (prop === 'fillRect') return (x, y, w, h) => calls.push({ color: fillStyle, x, y, w, h });
      if (prop === 'fillStyle') return fillStyle;
      throw new Error(`unsupported ctx read: ${String(prop)}`);
    },
    set(_, prop, value) {
      if (prop === 'fillStyle') {
        fillStyle = value;
        return true;
      }
      throw new Error(`unsupported ctx write: ${String(prop)}`);
    },
  });
  return { calls, ctx };
}

test('all ten roster enemy types map to unique, sized art profiles', () => {
  const rosterIds = ENEMY_TYPES.map((type) => type.id).sort();
  assert.deepEqual([...ENEMY_ART_IDS].sort(), rosterIds);
  assert.equal(ENEMY_ART_IDS.length, 10);
  assert.equal(getEnemyArt('not-a-type'), null);

  const signatures = new Set();
  for (const id of rosterIds) {
    const art = getEnemyArt(id);
    const type = findType(id);
    const isAir = type.kind === 'air';
    assert.ok(art, `${id} has art metadata`);
    assert.equal(ENEMY_ART[id], art);
    assert.deepEqual([art.width, art.height], EXPECTED_SIZES[id], `${id} keeps its designed sprite size`);
    assert.equal(art.hitboxWidth, type.width || (isAir ? 16 : 14));
    assert.equal(art.hitboxHeight, type.height || (isAir ? 12 : 16));
    assert.equal(art.anchor, isAir ? 'center' : 'bottom');
    assert.ok(art.motif.length >= 4);
    signatures.add(`${art.width}x${art.height}:${art.motif}`);
  }
  assert.equal(signatures.size, 10, 'each enemy has a distinct size/motif profile');
});

test('unknown enemy types are not handled so the legacy renderer can fall back', () => {
  const { ctx, calls } = createRecordingContext();
  const unknown = { typeId: 'mystery', behavior: 'unknown', x: 40, y: 130, w: 14, h: 16, facing: 1 };
  assert.equal(drawEnemyArtwork(ctx, unknown, 40, 130, 0.4), false);
  assert.equal(drawEnemyArtwork(ctx, { behavior: 'patrol', x: 40, y: 130, w: 14, h: 16 }, 40, 130, 0.4), false);
  assert.equal(calls.length, 0, 'unhandled enemies draw nothing');
});

test('every enemy draws a rich multi-part sprite with integer coordinates inside sane bounds', () => {
  for (const id of ENEMY_ART_IDS) {
    const enemy = makeEnemy(id);
    const art = ENEMY_ART[id];
    const { ctx, calls } = createRecordingContext();
    assert.equal(drawEnemyArtwork(ctx, enemy, enemy.x, enemy.y, 0.35), true);

    assert.ok(calls.length >= 30, `${id} records many primitives (${calls.length})`);
    const colors = new Set(calls.map((call) => call.color));
    assert.ok(colors.size >= 6, `${id} uses a rich palette (${colors.size})`);

    for (const call of calls) {
      assert.equal(typeof call.color, 'string');
      assert.ok(call.color.startsWith('#'), `${id} uses flat hex colors only (${call.color})`);
      for (const value of [call.x, call.y, call.w, call.h]) {
        assert.ok(Number.isInteger(value), `${id} keeps integer pixel positions (${value})`);
      }
      assert.ok(call.w > 0 && call.h > 0, `${id} draws visible pixels`);
    }

    const layout = computeEnemyArtLayout(enemy, art, enemy.x, enemy.y);
    const minX = Math.min(...calls.map((call) => call.x));
    const maxX = Math.max(...calls.map((call) => call.x + call.w));
    const minY = Math.min(...calls.map((call) => call.y));
    const maxY = Math.max(...calls.map((call) => call.y + call.h));
    assert.ok(minX >= layout.left - 2, `${id} stays near its left bound (${minX} < ${layout.left})`);
    assert.ok(maxX <= layout.left + layout.spriteW + 2, `${id} stays near its right bound (${maxX} > ${layout.left + layout.spriteW})`);
    assert.ok(minY >= layout.top - 2, `${id} stays near its top bound (${minY} < ${layout.top})`);
    assert.ok(maxY <= layout.top + layout.spriteH + 2, `${id} stays near its bottom bound (${maxY} > ${layout.top + layout.spriteH})`);

    if (art.anchor === 'bottom') {
      assert.equal(layout.top + layout.spriteH, enemy.y + enemy.h, `${id} is bottom anchored to the hitbox`);
      const centerDelta = Math.abs((layout.left + layout.spriteW / 2) - (enemy.x + enemy.w / 2));
      assert.ok(centerDelta <= 1, `${id} is horizontally centered on the hitbox`);
    } else {
      const centerX = layout.left + layout.spriteW / 2;
      const centerY = layout.top + layout.spriteH / 2;
      assert.ok(Math.abs(centerX - (enemy.x + enemy.w / 2)) <= 1, `${id} is centered on the air hitbox horizontally`);
      assert.ok(Math.abs(centerY - (enemy.y + enemy.h / 2)) <= 1, `${id} is centered on the air hitbox vertically`);
    }
  }
});

test('facing left mirrors the whole sprite horizontally around its anchor', () => {
  for (const id of ENEMY_ART_IDS) {
    const enemy = makeEnemy(id);
    const art = ENEMY_ART[id];
    const right = createRecordingContext();
    const left = createRecordingContext();
    assert.equal(drawEnemyArtwork(right.ctx, { ...enemy, facing: 1 }, enemy.x, enemy.y, 0.4), true);
    assert.equal(drawEnemyArtwork(left.ctx, { ...enemy, facing: -1 }, enemy.x, enemy.y, 0.4), true);
    assert.equal(left.calls.length, right.calls.length);

    const layout = computeEnemyArtLayout(enemy, art, enemy.x, enemy.y);
    const doubledCenter = layout.left * 2 + layout.spriteW;
    const mirrorKey = (call) => `${call.color}:${doubledCenter - (call.x + call.w)},${call.y},${call.w},${call.h}`;
    const key = (call) => `${call.color}:${call.x},${call.y},${call.w},${call.h}`;
    assert.deepEqual(left.calls.map(mirrorKey), right.calls.map(key), `${id} mirrors exactly`);
    assert.notDeepEqual(left.calls.map((call) => call.x), right.calls.map((call) => call.x), `${id} visibly flips`);
  }
});

test('drawing is deterministic, animated over time and only uses flat fillRect primitives', () => {
  for (const id of ENEMY_ART_IDS) {
    const enemy = makeEnemy(id);
    const first = createRecordingContext();
    const second = createRecordingContext();
    drawEnemyArtwork(first.ctx, enemy, enemy.x, enemy.y, 0.4);
    drawEnemyArtwork(second.ctx, enemy, enemy.x, enemy.y, 0.4);
    assert.deepEqual(first.calls, second.calls, `${id} draws deterministically`);

    const strict = createStrictContext();
    assert.equal(drawEnemyArtwork(strict.ctx, enemy, enemy.x, enemy.y, 0.4), true, `${id} needs no unsupported ctx effects`);
    assert.ok(strict.calls.length > 0);

    const frames = new Set();
    for (const time of [0.05, 0.35, 0.7, 1.05, 1.4]) {
      const frame = createRecordingContext();
      drawEnemyArtwork(frame.ctx, enemy, enemy.x, enemy.y, time);
      frames.add(JSON.stringify(frame.calls));
    }
    assert.ok(frames.size >= 2, `${id} animates between distinct poses`);
  }
});

test('small split variants keep their scaled silhouette anchored to their own hitbox', () => {
  const enemy = makeEnemy('patrol', { w: 9, h: 12, y: 143, small: true });
  const art = ENEMY_ART.patrol;
  const layout = computeEnemyArtLayout(enemy, art, enemy.x, enemy.y);
  assert.ok(layout.scale < 1, 'split patrols scale down');
  assert.ok(layout.spriteW < art.width && layout.spriteH < art.height);
  assert.equal(layout.top + layout.spriteH, enemy.y + enemy.h);
  const { ctx, calls } = createRecordingContext();
  assert.equal(drawEnemyArtwork(ctx, enemy, enemy.x, enemy.y, 0.4), true);
  assert.ok(calls.length >= 30);
});

test('drawEnemySprite routes known types through the new art and keeps the legacy fallback', () => {
  const enemy = makeEnemy('patrol', { x: 100, facing: 1 });
  const direct = createRecordingContext();
  drawEnemyArtwork(direct.ctx, enemy, 100, enemy.y, 0.4);

  const viaRenderer = createRecordingContext();
  drawEnemySprite(viaRenderer.ctx, enemy, 0, 400);
  assert.equal(viaRenderer.calls.length, direct.calls.length + 1, 'renderer adds only its ground shadow');
  assert.deepEqual(viaRenderer.calls.slice(1), direct.calls);

  const unknown = {
    id: 'x', typeId: 'unknown-type', behavior: 'unknown-behavior',
    x: 60, y: 139, w: 14, h: 16, kind: 'ground', facing: 1, phase: 0, color: '#cf6758',
  };
  const fallback = createRecordingContext();
  drawEnemySprite(fallback.ctx, unknown, 0, 400);
  assert.ok(fallback.calls.length > 1, 'legacy fallback still paints unknown enemy types');
  assert.ok(fallback.calls.some((call) => call.color === '#cf6758'), 'legacy fallback still uses the enemy body color');
});
