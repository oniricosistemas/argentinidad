import { LEVELS } from './levels.js';

const SHEET_URLS = [
  new URL('../assets/bosses/bosses-levels-01-05-concept.jpg', import.meta.url).href,
  new URL('../assets/bosses/bosses-levels-06-10-concept.jpg', import.meta.url).href,
];
const COLUMNS = 5;
const ROWS = 2;
export const BOSS_FRAME_INSET = 4;
const BOSS_SPRITE_MIN_HEIGHT = 52;
const BOSS_SPRITE_HEIGHT_BONUS = 16;
const BACKGROUND_TOLERANCE = 10;

const frames = {};
LEVELS.forEach((level, index) => {
  const sheet = Math.floor(index / COLUMNS);
  const column = index % COLUMNS;
  frames[level.miniBoss.name] = Object.freeze({ sheet, row: 0, column });
  frames[level.boss.name] = Object.freeze({ sheet, row: 1, column });
});

export const BOSS_SPRITE_FRAMES = Object.freeze(frames);
export const getBossSpriteFrame = (name) => BOSS_SPRITE_FRAMES[name] || null;

const spriteCache = new Map();
const sheetImages = SHEET_URLS.map((url) => {
  if (typeof Image === 'undefined') return null;
  const image = new Image();
  image.src = url;
  return image;
});

export function removeConnectedBackground(data, width, height, tolerance = BACKGROUND_TOLERANCE) {
  if (width <= 0 || height <= 0 || data.length !== width * height * 4) return data;
  const pixelCount = width * height;
  const edgeIndexes = [0, width - 1, (height - 1) * width, pixelCount - 1];
  const backgrounds = edgeIndexes.map((index) => {
    const offset = index * 4;
    return [data[offset], data[offset + 1], data[offset + 2]];
  });
  const nearBackground = (pixelIndex) => {
    const offset = pixelIndex * 4;
    return backgrounds.some(([r, g, b]) => {
      const dr = data[offset] - r;
      const dg = data[offset + 1] - g;
      const db = data[offset + 2] - b;
      return dr * dr + dg * dg + db * db <= tolerance ** 2 * 3;
    });
  };
  const visited = new Uint8Array(pixelCount);
  const queue = new Int32Array(pixelCount);
  let head = 0;
  let tail = 0;

  const add = (index) => {
    if (visited[index]) return;
    visited[index] = 1;
    if (!nearBackground(index)) return;
    queue[tail++] = index;
    data[index * 4 + 3] = 0;
  };

  for (let x = 0; x < width; x++) {
    add(x);
    add((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    add(y * width);
    add(y * width + width - 1);
  }

  while (head < tail) {
    const index = queue[head++];
    const x = index % width;
    const y = Math.floor(index / width);
    if (x > 0) add(index - 1);
    if (x + 1 < width) add(index + 1);
    if (y > 0) add(index - width);
    if (y + 1 < height) add(index + width);
  }
  return data;
}

function eraseEdgeBackground(context, width, height) {
  const imageData = context.getImageData(0, 0, width, height);
  removeConnectedBackground(imageData.data, width, height);
  context.putImageData(imageData, 0, 0);
}

function createSpriteCanvas(name, frame, sheet) {
  if (typeof document === 'undefined') return null;
  const cellWidth = sheet.naturalWidth / COLUMNS;
  const cellHeight = sheet.naturalHeight / ROWS;
  const sourceX = frame.column * cellWidth + BOSS_FRAME_INSET;
  const sourceY = frame.row * cellHeight + BOSS_FRAME_INSET;
  const sourceWidth = cellWidth - BOSS_FRAME_INSET * 2;
  const sourceHeight = cellHeight - BOSS_FRAME_INSET * 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(sourceWidth);
  canvas.height = Math.round(sourceHeight);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  context.imageSmoothingEnabled = false;
  context.drawImage(sheet, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height);
  eraseEdgeBackground(context, canvas.width, canvas.height);
  spriteCache.set(name, canvas);
  return canvas;
}

export function getBossSpriteHeight(height) {
  return Math.max(height + BOSS_SPRITE_HEIGHT_BONUS, BOSS_SPRITE_MIN_HEIGHT);
}

export function computeBossSpriteLayout({ x, y, width, height, aspect = 1 }) {
  const spriteHeight = getBossSpriteHeight(height);
  const spriteWidth = Math.round(spriteHeight * aspect);
  return {
    x: Math.round(x + (width - spriteWidth) / 2),
    y: Math.round(y + height - spriteHeight),
    width: spriteWidth,
    height: spriteHeight,
  };
}

export function drawBossSpriteImage(ctx, boss, x, y, width, height) {
  const frame = getBossSpriteFrame(boss.name);
  if (!frame) return false;
  const sheet = sheetImages[frame.sheet];
  if (!sheet?.complete || sheet.naturalWidth === 0 || typeof document === 'undefined') return false;

  const sprite = spriteCache.get(boss.name) || createSpriteCanvas(boss.name, frame, sheet);
  if (!sprite) return false;
  const layout = computeBossSpriteLayout({
    x, y, width, height, aspect: sprite.width / sprite.height,
  });
  ctx.drawImage(sprite, layout.x, layout.y, layout.width, layout.height);
  return true;
}
