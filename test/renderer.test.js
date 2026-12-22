import test from 'node:test';
import assert from 'node:assert/strict';
import { ERA_ART_THEMES } from '../src/renderer.js';
import { LEVELS } from '../src/levels.js';

test('every era has a dedicated original pixel-art backdrop theme', () => {
  assert.equal(ERA_ART_THEMES.length, 10);
  assert.equal(new Set(ERA_ART_THEMES).size, 10);
  assert.ok(LEVELS.every((level) => ERA_ART_THEMES.includes(level.theme)));
});
