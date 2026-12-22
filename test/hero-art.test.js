import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_SHEET_GRID,
  HERO_SHEET_URLS,
  HERO_SPRITE_CELLS,
  removeMagentaBackground,
  selectHeroAnimation,
} from '../src/hero-art.js';
import * as heroArt from '../src/hero-art.js';
import { CHARACTERS } from '../src/characters.js';
import { COMBAT_BALANCE } from '../src/mechanics.js';

test('all three heroes map to their generated animation sheet', () => {
  assert.deepEqual(Object.keys(HERO_SHEET_URLS).sort(), CHARACTERS.map((hero) => hero.id).sort());
  for (const hero of CHARACTERS) {
    assert.match(HERO_SHEET_URLS[hero.id], new RegExp(`/assets/heroes/${hero.id}-animation-sheet\\.jpg$`));
  }
});

test('each 4x4 sheet exposes 16 unique row-major animation cells', () => {
  assert.deepEqual(HERO_SHEET_GRID, { columns: 4, rows: 4 });
  const entries = Object.entries(HERO_SPRITE_CELLS);
  assert.equal(entries.length, 16);
  const keys = entries.map(([, { row, column }]) => `${row}:${column}`);
  assert.equal(new Set(keys).size, 16);
  const expectedRowMajor = [
    'idleA', 'idleB', 'blink', 'runA',
    'runB', 'runC', 'runD', 'runE',
    'jumpRising', 'jumpApex', 'jumpFalling', 'crouch',
    'shoot', 'damage', 'deathFalling', 'deathGround',
  ];
  expectedRowMajor.forEach((name, index) => {
    assert.deepEqual(HERO_SPRITE_CELLS[name], {
      row: Math.floor(index / 4),
      column: index % 4,
    });
  });
});

test('animation selector chooses idle, run, jump, crouch, damage, death and shoot cells', () => {
  const base = {
    onGround: true, crouching: false, dying: false, invulnerable: 0,
    shotFlash: 0, animTime: 0, vy: 0, facing: 1, w: 12, h: 21,
  };

  assert.deepEqual(selectHeroAnimation(base, 0), HERO_SPRITE_CELLS.idleA);
  assert.deepEqual(selectHeroAnimation(base, 700), HERO_SPRITE_CELLS.idleB);
  assert.deepEqual(selectHeroAnimation(base, 2850), HERO_SPRITE_CELLS.blink);

  const runNames = ['runA', 'runB', 'runC', 'runD', 'runE'];
  const runFrames = runNames.map((name, index) =>
    selectHeroAnimation({ ...base, animTime: (index + 0.5) / 1.35 }, 0));
  runNames.forEach((name, index) => {
    assert.deepEqual(runFrames[index], HERO_SPRITE_CELLS[name]);
  });

  assert.deepEqual(selectHeroAnimation({ ...base, onGround: false, vy: -90 }, 0), HERO_SPRITE_CELLS.jumpRising);
  assert.deepEqual(selectHeroAnimation({ ...base, onGround: false, vy: 0 }, 0), HERO_SPRITE_CELLS.jumpApex);
  assert.deepEqual(selectHeroAnimation({ ...base, onGround: false, vy: 90 }, 0), HERO_SPRITE_CELLS.jumpFalling);

  assert.deepEqual(selectHeroAnimation({ ...base, crouching: true, h: 13 }, 0), HERO_SPRITE_CELLS.crouch);
  assert.deepEqual(selectHeroAnimation({ ...base, invulnerable: 0.4 }, 0), HERO_SPRITE_CELLS.damage);
  assert.deepEqual(selectHeroAnimation({ ...base, dying: true, onGround: false, vy: -60 }, 0), HERO_SPRITE_CELLS.deathFalling);
  assert.deepEqual(selectHeroAnimation({ ...base, dying: true, onGround: true, vy: 0 }, 0), HERO_SPRITE_CELLS.deathGround);
  assert.deepEqual(selectHeroAnimation({ ...base, shotFlash: 0.08 }, 0), HERO_SPRITE_CELLS.shoot);
  assert.deepEqual(selectHeroAnimation(base, 0, { aimUp: true }), HERO_SPRITE_CELLS.shoot);
});

test('damage recoil is brief while long invulnerability keeps locomotion and combat poses', () => {
  const base = {
    onGround: true, crouching: false, dying: false, invulnerable: 0,
    shotFlash: 0, animTime: 0, vy: 0, facing: 1, w: 12, h: 21,
  };
  const freshInvulnerability = COMBAT_BALANCE.playerInvulnerabilitySeconds;

  const runner = { ...base, animTime: 1.5, invulnerable: freshInvulnerability };
  assert.deepEqual(selectHeroAnimation(runner, 1000), HERO_SPRITE_CELLS.damage);
  runner.invulnerable = freshInvulnerability - 0.1;
  assert.deepEqual(selectHeroAnimation(runner, 1100), HERO_SPRITE_CELLS.damage);
  runner.invulnerable = freshInvulnerability - 0.2;
  assert.deepEqual(selectHeroAnimation(runner, 1200), HERO_SPRITE_CELLS.runC);

  const airborne = { ...base, onGround: false, vy: -90, invulnerable: freshInvulnerability };
  assert.deepEqual(selectHeroAnimation(airborne, 2000), HERO_SPRITE_CELLS.damage);
  airborne.invulnerable = freshInvulnerability - 0.25;
  assert.deepEqual(selectHeroAnimation(airborne, 2250), HERO_SPRITE_CELLS.jumpRising);

  const shieldedHit = { ...base, shotFlash: 0.1, invulnerable: 0.65 };
  assert.deepEqual(selectHeroAnimation(shieldedHit, 3000), HERO_SPRITE_CELLS.damage);
  shieldedHit.invulnerable = 0.4;
  assert.deepEqual(selectHeroAnimation(shieldedHit, 3300), HERO_SPRITE_CELLS.shoot);

  runner.invulnerable = 0;
  assert.deepEqual(selectHeroAnimation(runner, 1300), HERO_SPRITE_CELLS.runC);
  runner.invulnerable = freshInvulnerability;
  assert.deepEqual(selectHeroAnimation(runner, 1400), HERO_SPRITE_CELLS.damage);
});

test('hero sprites use a larger gameplay presentation while keeping the ground foot anchor', () => {
  assert.equal(heroArt.HERO_CELL_HEIGHT, 50);
  const layout = heroArt.computeHeroSpriteLayout({
    trimmedWidth: 90, trimmedHeight: 180, cellWidth: 200, cellHeight: 216, minX: 55,
  });
  const scale = 50 / 216;
  assert.equal(layout.height, Math.round(180 * scale));
  assert.equal(layout.width, Math.round(90 * scale));
  assert.equal(layout.y + layout.height, 0);
  assert.equal(layout.x, Math.round((55 - 100) * scale));
});

test('selector preview uses the idleA cell and a centered 96x72 layout', () => {
  assert.deepEqual(heroArt.HERO_SELECTOR_CELL, heroArt.HERO_SPRITE_CELLS.idleA);
  assert.deepEqual(heroArt.HERO_SELECTOR_CANVAS, { width: 96, height: 72 });
  const layout = heroArt.computeHeroSelectorLayout(120, 200);
  assert.ok(layout.x >= 0 && layout.y >= 0);
  assert.ok(layout.x + layout.width <= 96);
  assert.ok(layout.y + layout.height <= 72);
  assert.equal(layout.height, 64);
  assert.ok(Math.abs((layout.x + layout.width / 2) - 48) <= 1);
  assert.ok(Math.abs((layout.y + layout.height / 2) - 36) <= 1);
});

test('selector preview draws the idleA sheet frame once loaded and notifies redraw listeners', async () => {
  const originalImage = globalThis.Image;
  const originalDocument = globalThis.document;
  const sheetImages = [];
  const createdCanvases = [];

  const makeCanvasMock = () => {
    const canvas = { width: 0, height: 0, _context: null, _calls: null };
    const calls = { drawImage: [], clearRect: [], fillRect: [] };
    const context = {
      canvas,
      imageSmoothingEnabled: true,
      save() {},
      restore() {},
      translate() {},
      scale() {},
      drawImage(...args) { calls.drawImage.push(args); },
      clearRect(...args) { calls.clearRect.push(args); },
      fillRect(...args) { calls.fillRect.push(args); },
      putImageData() {},
      getImageData(x, y, width, height) {
        const data = new Uint8ClampedArray(width * height * 4);
        for (let offset = 0; offset < data.length; offset += 4) {
          data[offset] = 32;
          data[offset + 1] = 44;
          data[offset + 2] = 56;
          data[offset + 3] = 255;
        }
        return { data, width, height };
      },
    };
    canvas._context = context;
    canvas._calls = calls;
    canvas.getContext = () => context;
    createdCanvases.push(canvas);
    return { canvas, context, calls };
  };

  class FakeImage {
    constructor() {
      this.listeners = new Map();
      this.complete = false;
      this.naturalWidth = 0;
      this.naturalHeight = 0;
      this._src = '';
      sheetImages.push(this);
    }

    addEventListener(type, listener) {
      const listeners = this.listeners.get(type) || [];
      listeners.push(listener);
      this.listeners.set(type, listeners);
    }

    set src(value) { this._src = value; }
    get src() { return this._src; }

    emit(type) {
      this.complete = type === 'load';
      this.naturalWidth = type === 'load' ? 1152 : 0;
      this.naturalHeight = type === 'load' ? 864 : 0;
      for (const listener of this.listeners.get(type) || []) listener();
    }
  }

  try {
    globalThis.Image = FakeImage;
    globalThis.document = {
      createElement(tag) {
        assert.equal(tag, 'canvas');
        return makeCanvasMock().canvas;
      },
    };

    const mod = await import(new URL('../src/hero-art.js?selector-preview-test=1', import.meta.url).href);
    assert.equal(sheetImages.length, 3);

    const preview = makeCanvasMock();
    preview.canvas.width = 96;
    preview.canvas.height = 72;
    const hero = { id: 'malena' };
    assert.equal(mod.drawHeroSelectorPreview(preview.context, hero), false, 'falls back until the sheet is ready');

    const readyEvents = [];
    const unsubscribe = mod.onHeroSheetReady(() => readyEvents.push('sheet'));
    assert.equal(readyEvents.length, 0);
    sheetImages[0].emit('load');
    assert.equal(readyEvents.length, 1, 'sheet load notifies selector listeners');

    assert.equal(mod.drawHeroSelectorPreview(preview.context, hero), true);
    assert.deepEqual(preview.calls.clearRect, [[0, 0, 96, 72]]);
    assert.equal(preview.calls.fillRect.length, 0, 'selector canvas background stays transparent');
    assert.equal(preview.calls.drawImage.length, 1);
    const [, dx, dy, dw, dh] = preview.calls.drawImage[0];
    assert.ok(dw > 0 && dh > 0);
    assert.ok(dx >= 0 && dy >= 0 && dx + dw <= 96 && dy + dh <= 72);
    assert.ok(Math.abs((dx + dw / 2) - 48) <= 1);
    assert.ok(Math.abs((dy + dh / 2) - 36) <= 1);

    const cellCanvas = createdCanvases.find((canvas) => canvas._calls.drawImage.some(([source]) => source instanceof FakeImage));
    const cellDraw = cellCanvas._calls.drawImage.find(([source]) => source instanceof FakeImage);
    assert.equal(cellDraw[0], sheetImages[0]);
    assert.equal(cellDraw[1], 0, 'selector samples idleA column 0');
    assert.equal(cellDraw[2], 0, 'selector samples idleA row 0');

    unsubscribe();
    sheetImages[1].emit('load');
    assert.equal(readyEvents.length, 1, 'unsubscribed listeners stop receiving load notifications');
  } finally {
    if (originalImage === undefined) delete globalThis.Image;
    else globalThis.Image = originalImage;
    if (originalDocument === undefined) delete globalThis.document;
    else globalThis.document = originalDocument;
  }
});

test('magenta keying removes background and halos while preserving character colors', () => {
  const width = 6;
  const height = 4;
  const pixels = new Uint8ClampedArray(width * height * 4);
  const setPixel = (x, y, [r, g, b, a = 255]) => pixels.set([r, g, b, a], (y * width + x) * 4);
  const pixel = (x, y) => {
    const offset = (y * width + x) * 4;
    return [pixels[offset], pixels[offset + 1], pixels[offset + 2], pixels[offset + 3]];
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) setPixel(x, y, [255, 0, 255]);
  }
  setPixel(1, 0, [249, 14, 246]); // JPEG variation in the magenta backdrop
  setPixel(2, 0, [170, 70, 165]); // magenta halo blended into the outline
  setPixel(5, 0, [220, 140, 215]); // despill feather band
  setPixel(0, 1, [28, 32, 44]); // dark costume/outline
  setPixel(1, 1, [214, 96, 92]); // Tana coral cap
  setPixel(2, 1, [76, 61, 87]); // dark purple overalls/cap shadow
  setPixel(3, 1, [98, 220, 190]); // teal scarf
  setPixel(4, 1, [226, 214, 198]); // pale shirt

  removeMagentaBackground(pixels, width, height);

  assert.equal(pixel(0, 0)[3], 0, 'magenta backdrop becomes transparent');
  assert.equal(pixel(1, 0)[3], 0, 'JPEG magenta variation becomes transparent');
  assert.equal(pixel(2, 0)[3], 0, 'blended magenta halo becomes transparent');
  const feather = pixel(5, 0);
  assert.ok(feather[3] > 0 && feather[3] < 255, 'despill feather keeps partial edge alpha');
  assert.ok(feather[0] <= 160 && feather[2] <= 160, 'despill clamps magenta spill on feather pixels');
  assert.deepEqual(pixel(0, 1), [28, 32, 44, 255], 'dark costume stays opaque');
  assert.deepEqual(pixel(1, 1), [214, 96, 92, 255], 'coral cap stays opaque');
  assert.deepEqual(pixel(2, 1), [76, 61, 87, 255], 'dark purple cloth stays opaque');
  assert.deepEqual(pixel(3, 1), [98, 220, 190, 255], 'teal scarf stays opaque');
  assert.deepEqual(pixel(4, 1), [226, 214, 198, 255], 'pale shirt stays opaque');
});
