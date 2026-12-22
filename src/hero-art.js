const HERO_IDS = ['malena', 'ciro', 'tana'];
const COLUMNS = 4;
const ROWS = 4;
export const HERO_CELL_HEIGHT = 50;
const HERO_SELECTOR_PADDING = 4;
const HERO_DAMAGE_RECOIL_MS = 180;
const MAGENTA_LOW = 45;
const MAGENTA_HIGH = 80;
const MAGENTA_DESPILL = 18;

export const HERO_SHEET_GRID = Object.freeze({ columns: COLUMNS, rows: ROWS });
export const HERO_SELECTOR_CANVAS = Object.freeze({ width: 96, height: 72 });

export const HERO_SHEET_URLS = Object.freeze(Object.fromEntries(HERO_IDS.map((id) => [
  id,
  new URL(`../assets/heroes/${id}-animation-sheet.jpg`, import.meta.url).href,
])));

const cell = (row, column) => Object.freeze({ row, column });

export const HERO_SPRITE_CELLS = Object.freeze({
  idleA: cell(0, 0),
  idleB: cell(0, 1),
  blink: cell(0, 2),
  runA: cell(0, 3),
  runB: cell(1, 0),
  runC: cell(1, 1),
  runD: cell(1, 2),
  runE: cell(1, 3),
  jumpRising: cell(2, 0),
  jumpApex: cell(2, 1),
  jumpFalling: cell(2, 2),
  crouch: cell(2, 3),
  shoot: cell(3, 0),
  damage: cell(3, 1),
  deathFalling: cell(3, 2),
  deathGround: cell(3, 3),
});

export const HERO_SELECTOR_CELL = HERO_SPRITE_CELLS.idleA;

const RUN_CYCLE = ['runA', 'runB', 'runC', 'runD', 'runE'];
const recoilStates = new WeakMap();

function isDamageRecoilActive(p, invulnerable, time) {
  const ms = Number(time) || 0;
  if (!(invulnerable > 0)) {
    if (p && typeof p === 'object') recoilStates.delete(p);
    return false;
  }
  const previous = p && typeof p === 'object' ? recoilStates.get(p) : null;
  if (!previous || invulnerable > previous.invulnerable + 1e-6 || ms < previous.hitAt) {
    if (p && typeof p === 'object') recoilStates.set(p, { invulnerable, hitAt: ms });
    return true;
  }
  previous.invulnerable = invulnerable;
  return ms - previous.hitAt < HERO_DAMAGE_RECOIL_MS;
}

export function selectHeroAnimation(p, time = 0, options = {}) {
  const onGround = p.onGround !== false;
  const crouching = Boolean(p.crouching || (p.h !== undefined && p.h <= 15));
  const animTime = Number(p.animTime) || 0;
  const vy = Number(p.vy) || 0;
  const invulnerable = Number(p.invulnerable) || 0;
  const shotFlash = Number(p.shotFlash) || 0;
  const aimUp = Boolean(options.aimUp);
  const aimDown = Boolean(options.aimDown);

  if (p.dying) return onGround ? HERO_SPRITE_CELLS.deathGround : HERO_SPRITE_CELLS.deathFalling;
  if (isDamageRecoilActive(p, invulnerable, time)) return HERO_SPRITE_CELLS.damage;
  if (crouching) return HERO_SPRITE_CELLS.crouch;
  if (shotFlash > 0 || aimUp || aimDown) return HERO_SPRITE_CELLS.shoot;
  if (!onGround) {
    if (vy < -12) return HERO_SPRITE_CELLS.jumpRising;
    if (vy > 12) return HERO_SPRITE_CELLS.jumpFalling;
    return HERO_SPRITE_CELLS.jumpApex;
  }
  if (Math.abs(animTime) > 0.01) {
    const index = Math.floor(Math.abs(animTime) * 1.35) % RUN_CYCLE.length;
    return HERO_SPRITE_CELLS[RUN_CYCLE[index]];
  }
  const ms = Math.max(0, Number(time) || 0);
  const blinkPhase = ms % 3200;
  if (blinkPhase >= 2800 && blinkPhase < 2920) return HERO_SPRITE_CELLS.blink;
  return HERO_SPRITE_CELLS[Math.floor(ms / 700) % 2 === 0 ? 'idleA' : 'idleB'];
}

export function removeMagentaBackground(data, width, height, {
  low = MAGENTA_LOW,
  high = MAGENTA_HIGH,
  despill = MAGENTA_DESPILL,
} = {}) {
  if (width <= 0 || height <= 0 || data.length !== width * height * 4) return data;
  const pixelCount = width * height;
  for (let index = 0; index < pixelCount; index++) {
    const offset = index * 4;
    if (data[offset + 3] === 0) continue;
    const r = data[offset];
    const g = data[offset + 1];
    const b = data[offset + 2];
    const magenta = Math.min(r, b) - g;
    if (magenta <= low) continue;
    if (magenta >= high) {
      data[offset] = 0;
      data[offset + 1] = 0;
      data[offset + 2] = 0;
      data[offset + 3] = 0;
      continue;
    }
    const strength = (magenta - low) / (high - low);
    const limit = g + despill;
    data[offset] = Math.min(r, limit);
    data[offset + 2] = Math.min(b, limit);
    data[offset + 3] = Math.round(data[offset + 3] * (1 - strength));
  }
  return data;
}

const sheetReadyListeners = new Set();

function announceHeroSheetReady() {
  for (const listener of [...sheetReadyListeners]) {
    try { listener(); } catch { /* Selector redraws must never break sheet loading. */ }
  }
}

export function onHeroSheetReady(listener) {
  if (typeof listener !== 'function') return () => {};
  sheetReadyListeners.add(listener);
  return () => sheetReadyListeners.delete(listener);
}

const sheetImages = HERO_IDS.map((id) => {
  if (typeof Image === 'undefined') return null;
  const image = new Image();
  const notify = () => announceHeroSheetReady();
  if (typeof image.addEventListener === 'function') {
    image.addEventListener('load', notify);
    image.addEventListener('error', notify);
  } else {
    image.onload = notify;
    image.onerror = notify;
  }
  image.src = HERO_SHEET_URLS[id];
  return image;
});
const sheetIndexById = new Map(HERO_IDS.map((id, index) => [id, index]));
const spriteCache = new Map();

function readyHeroSheet(heroId) {
  const sheetIndex = sheetIndexById.get(heroId);
  if (sheetIndex === undefined) return null;
  const sheet = sheetImages[sheetIndex];
  if (!sheet?.complete || sheet.naturalWidth === 0 || sheet.naturalHeight === 0) return null;
  return sheet;
}

function getHeroSprite(heroId, frame) {
  if (typeof document === 'undefined') return null;
  const sheet = readyHeroSheet(heroId);
  if (!sheet) return null;
  const cacheKey = `${heroId}:${frame.row}:${frame.column}`;
  let sprite = spriteCache.get(cacheKey);
  if (!sprite) {
    sprite = createSpriteCanvas(sheet, frame);
    if (!sprite) return null;
    spriteCache.set(cacheKey, sprite);
  }
  return sprite;
}

function createSpriteCanvas(sheet, frame) {
  if (typeof document === 'undefined') return null;
  const cellWidth = sheet.naturalWidth / COLUMNS;
  const cellHeight = sheet.naturalHeight / ROWS;
  const sourceX = Math.round(frame.column * cellWidth);
  const sourceY = Math.round(frame.row * cellHeight);
  const sourceWidth = Math.round((frame.column + 1) * cellWidth) - sourceX;
  const sourceHeight = Math.round((frame.row + 1) * cellHeight) - sourceY;
  if (sourceWidth <= 0 || sourceHeight <= 0) return null;

  const cellCanvas = document.createElement('canvas');
  cellCanvas.width = sourceWidth;
  cellCanvas.height = sourceHeight;
  const cellContext = cellCanvas.getContext('2d', { willReadFrequently: true });
  if (!cellContext) return null;
  cellContext.imageSmoothingEnabled = false;
  cellContext.drawImage(sheet, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, sourceWidth, sourceHeight);
  const imageData = cellContext.getImageData(0, 0, sourceWidth, sourceHeight);
  removeMagentaBackground(imageData.data, sourceWidth, sourceHeight);
  cellContext.putImageData(imageData, 0, 0);

  let minX = sourceWidth;
  let minY = sourceHeight;
  let maxX = -1;
  let maxY = -1;
  const data = imageData.data;
  for (let y = 0; y < sourceHeight; y++) {
    for (let x = 0; x < sourceWidth; x++) {
      if (data[(y * sourceWidth + x) * 4 + 3] <= 8) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < minX || maxY < minY) return null;

  const trimmedWidth = maxX - minX + 1;
  const trimmedHeight = maxY - minY + 1;
  const trimmed = document.createElement('canvas');
  trimmed.width = trimmedWidth;
  trimmed.height = trimmedHeight;
  const trimmedContext = trimmed.getContext('2d');
  if (!trimmedContext) return null;
  trimmedContext.imageSmoothingEnabled = false;
  trimmedContext.drawImage(cellCanvas, minX, minY, trimmedWidth, trimmedHeight, 0, 0, trimmedWidth, trimmedHeight);
  return { canvas: trimmed, minX, cellWidth: sourceWidth, cellHeight: sourceHeight };
}

export function computeHeroSpriteLayout({ trimmedWidth, trimmedHeight, cellWidth, cellHeight, minX }) {
  const scale = HERO_CELL_HEIGHT / cellHeight;
  const width = Math.max(1, Math.round(trimmedWidth * scale));
  const height = Math.max(1, Math.round(trimmedHeight * scale));
  const x = Math.round((minX - cellWidth / 2) * scale);
  return { x, y: -height, width, height, scale };
}

export function computeHeroSelectorLayout(spriteWidth, spriteHeight, canvasWidth = HERO_SELECTOR_CANVAS.width, canvasHeight = HERO_SELECTOR_CANVAS.height, padding = HERO_SELECTOR_PADDING) {
  const scale = Math.min(
    (canvasWidth - padding * 2) / Math.max(1, spriteWidth),
    (canvasHeight - padding * 2) / Math.max(1, spriteHeight),
  );
  const width = Math.max(1, Math.round(spriteWidth * scale));
  const height = Math.max(1, Math.round(spriteHeight * scale));
  return {
    x: Math.round((canvasWidth - width) / 2),
    y: Math.round((canvasHeight - height) / 2),
    width,
    height,
    scale,
  };
}

export function drawHeroSelectorPreview(ctx, hero) {
  const sprite = getHeroSprite(hero?.id, HERO_SELECTOR_CELL);
  if (!sprite) return false;
  const canvasWidth = ctx.canvas?.width || HERO_SELECTOR_CANVAS.width;
  const canvasHeight = ctx.canvas?.height || HERO_SELECTOR_CANVAS.height;
  const layout = computeHeroSelectorLayout(sprite.canvas.width, sprite.canvas.height, canvasWidth, canvasHeight);
  ctx.save();
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite.canvas, layout.x, layout.y, layout.width, layout.height);
  ctx.restore();
  return true;
}

export function drawHeroSpriteImage(ctx, hero, p, camera, time, options = {}) {
  const heroId = hero?.id;
  const frame = selectHeroAnimation(p, time, options);
  const sprite = getHeroSprite(heroId, frame);
  if (!sprite) return false;
  const layout = computeHeroSpriteLayout({
    trimmedWidth: sprite.canvas.width,
    trimmedHeight: sprite.canvas.height,
    cellWidth: sprite.cellWidth,
    cellHeight: sprite.cellHeight,
    minX: sprite.minX,
  });

  const sx = Math.round(p.x + (p.w || 12) / 2 - camera);
  const by = Math.round(p.y + (p.h || 21));
  const facing = p.facing >= 0 ? 1 : -1;

  ctx.save();
  ctx.globalAlpha = p.dying ? 0.15 : 0.34;
  ctx.fillStyle = '#0b111b';
  ctx.fillRect(sx - 9, by - 2, 18, 3);
  ctx.restore();

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(sx, by);
  ctx.scale(facing, 1);
  ctx.drawImage(sprite.canvas, layout.x, layout.y, layout.width, layout.height);
  ctx.restore();
  return true;
}
