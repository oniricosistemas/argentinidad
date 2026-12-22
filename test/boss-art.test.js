import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels.js';
import * as bossArt from '../src/boss-art.js';
import { BOSS_SPRITE_FRAMES, removeConnectedBackground } from '../src/boss-art.js';

test('every miniboss and boss maps to its unique concept-sheet frame', () => {
  const expectedNames = LEVELS.flatMap((level) => [level.miniBoss.name, level.boss.name]).sort();
  assert.deepEqual(Object.keys(BOSS_SPRITE_FRAMES).sort(), expectedNames);

  const usedFrames = Object.values(BOSS_SPRITE_FRAMES)
    .map(({ sheet, row, column }) => `${sheet}:${row}:${column}`);
  assert.equal(usedFrames.length, 20);
  assert.equal(new Set(usedFrames).size, 20);

  LEVELS.forEach((level, index) => {
    const sheet = Math.floor(index / 5);
    const column = index % 5;
    assert.deepEqual(BOSS_SPRITE_FRAMES[level.miniBoss.name], { sheet, row: 0, column });
    assert.deepEqual(BOSS_SPRITE_FRAMES[level.boss.name], { sheet, row: 1, column });
  });
});

test('boss presentation uses a tighter frame inset and a larger bottom-center anchored sprite', () => {
  assert.equal(bossArt.BOSS_FRAME_INSET, 4);
  const layout = bossArt.computeBossSpriteLayout({ x: 200, y: 119, width: 30, height: 36, aspect: 0.8 });
  const oldHeight = Math.max(36 + 8, 44);
  assert.equal(layout.height, Math.max(36 + 16, 52));
  assert.ok(layout.height > oldHeight, 'boss presentation is larger than the previous scale');
  assert.equal(layout.y + layout.height, 119 + 36, 'boss sprite stays anchored at its bottom edge');
  assert.ok(Math.abs((layout.x + layout.width / 2) - (200 + 15)) <= 0.5, 'boss sprite stays horizontally centered');
  const tall = bossArt.computeBossSpriteLayout({ x: 10, y: 40, width: 44, height: 44, aspect: 1 });
  assert.equal(tall.height, 60);
  assert.equal(tall.y + tall.height, 84);
});

test('boss sprite keying clears connected panel background but preserves dark costume pixels', () => {
  const width = 5, height = 5;
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) pixels.set([16, 23, 34, 255], i * 4);
  pixels.set([26, 32, 44, 255], (1 * width + 2) * 4);
  pixels.set([32, 38, 48, 255], (2 * width + 2) * 4);
  pixels.set([32, 38, 48, 255], (2 * width + 3) * 4);

  removeConnectedBackground(pixels, width, height, 10);

  assert.equal(pixels[3], 0, 'edge-connected background becomes transparent');
  assert.equal(pixels[(1 * width + 2) * 4 + 3], 0, 'nearby JPEG background variation is removed');
  assert.equal(pixels[(2 * width + 2) * 4 + 3], 255, 'dark costume pixel remains opaque');
  assert.equal(pixels[(2 * width + 3) * 4 + 3], 255, 'connected dark costume cluster remains opaque');
});
