import { HERO_VISUALS } from './characters.js';
import { drawBossSpriteImage, getBossSpriteHeight } from './boss-art.js';
import { drawHeroSpriteImage } from './hero-art.js';
import { drawEnemyArtwork } from './enemy-art.js';

const W = 320;
const H = 180;
const FLOOR = 155;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const rect = (ctx, x, y, w, h, color) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
const circle = (ctx, cx, cy, radius, color) => {
  ctx.fillStyle = color;
  for (let y = -radius; y <= radius; y++) {
    const span = Math.floor(Math.sqrt(radius * radius - y * y));
    ctx.fillRect(Math.round(cx - span), Math.round(cy + y), span * 2 + 1, 1);
  }
};

function rgb(hex) {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value;
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
}
function shade(hex, amount) {
  const [r, g, b] = rgb(hex);
  const adjust = (v) => clamp(Math.round(amount >= 0 ? v + (255 - v) * amount : v * (1 + amount)), 0, 255);
  return `rgb(${adjust(r)}, ${adjust(g)}, ${adjust(b)})`;
}

function skyBands(ctx, colors, bottom = 118) {
  const band = Math.ceil(bottom / colors.length);
  colors.forEach((color, index) => rect(ctx, 0, index * band, W, band + 1, color));
  for (let i = 0; i < colors.length - 1; i++) {
    const y = (i + 1) * band - 10;
    ctx.fillStyle = colors[i + 1];
    for (let x = (i % 2) * 2; x < W; x += 4) ctx.fillRect(x, y + (x % 4), 2, 2);
  }
}

function drawSun(ctx, cx, cy, radius, color, glow, time = 0) {
  const t = time / 1000;
  circle(ctx, cx, cy, radius + 10, glow);
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI * 2 * i) / 16 + t * 0.04;
    const inner = radius + 7, outer = radius + 13 + Math.sin(t * 2 + i) * 2;
    rect(ctx, cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner, 2, 2, color);
    rect(ctx, cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer, 2, 2, shade(color, -0.2));
  }
  circle(ctx, cx, cy, radius, color);
  circle(ctx, cx - Math.round(radius * 0.2), cy - Math.round(radius * 0.25), Math.floor(radius * 0.65), shade(color, 0.22));
  rect(ctx, cx - radius + 5, cy + 4, radius * 2 - 10, 3, shade(color, -0.18));
}

function pixelCloud(ctx, x, y, size, color, shadow) {
  const s = size;
  circle(ctx, x + s * 0.28, y + s * 0.36, s * 0.2, color);
  circle(ctx, x + s * 0.52, y + s * 0.27, s * 0.3, color);
  circle(ctx, x + s * 0.76, y + s * 0.38, s * 0.22, color);
  rect(ctx, x + s * 0.08, y + s * 0.4, s * 0.84, s * 0.22, color);
  rect(ctx, x + s * 0.16, y + s * 0.62, s * 0.68, s * 0.08, shadow);
  rect(ctx, x + s * 0.36, y + s * 0.2, s * 0.2, s * 0.06, shade(color, 0.2));
}

function ridges(ctx, camera, baseY, color, highlight, factor, seed, slope = 28) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-20, baseY);
  for (let x = -20; x <= W + 40; x += 8) {
    const world = x + camera * factor;
    const y = baseY - Math.sin(world * 0.014 + seed) * slope - Math.sin(world * 0.033 + seed * 2) * (slope * 0.36) - slope * 0.5;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W + 40, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = highlight;
  for (let x = 0; x < W; x += 9) {
    const world = x + camera * factor;
    const y = baseY - Math.sin(world * 0.014 + seed) * slope - Math.sin(world * 0.033 + seed * 2) * (slope * 0.36) - slope * 0.5;
    if ((x + Math.round(camera * factor)) % 3 === 0) ctx.fillRect(x, y + 2, 4, 1);
  }
}

function tree(ctx, x, y, scale, canopy, trunk, accent) {
  const s = scale;
  rect(ctx, x - 2 * s, y - 18 * s, 4 * s, 18 * s, trunk);
  rect(ctx, x - 1 * s, y - 16 * s, 2 * s, 13 * s, shade(trunk, 0.2));
  circle(ctx, x, y - 25 * s, 13 * s, shade(canopy, -0.2));
  circle(ctx, x - 4 * s, y - 27 * s, 10 * s, canopy);
  circle(ctx, x + 6 * s, y - 29 * s, 8 * s, canopy);
  circle(ctx, x - 8 * s, y - 22 * s, 8 * s, canopy);
  rect(ctx, x - 8 * s, y - 32 * s, 5 * s, 2 * s, accent);
  rect(ctx, x + 5 * s, y - 24 * s, 4 * s, 2 * s, accent);
}

function building(ctx, x, y, w, h, base, dark, lit, windows = true, rows = 3) {
  rect(ctx, x, y, w, h, base);
  rect(ctx, x + w - 4, y, 4, h, dark);
  rect(ctx, x, y, w, 3, shade(base, 0.18));
  if (!windows) return;
  const gap = 5;
  for (let yy = y + 7; yy < y + h - 5; yy += gap) {
    for (let xx = x + 4; xx < x + w - 5; xx += gap) {
      const on = ((xx * 7 + yy * 3) % 11) < 5;
      rect(ctx, xx, yy, 2, 2, on ? lit : dark);
    }
  }
}

function particles(ctx, time, colors, count, mode = 'float') {
  const t = time / 1000;
  for (let i = 0; i < count; i++) {
    const phase = i * 1.77;
    const x = ((i * 47 + Math.sin(t * 0.5 + phase) * 12 + t * (mode === 'wind' ? 14 : 2)) % (W + 20) + W + 20) % (W + 20) - 10;
    const y = mode === 'rain' ? ((i * 29 + t * 120) % H) : 25 + ((i * 31 + Math.sin(t * 1.1 + phase) * 9) % 120);
    const color = colors[i % colors.length];
    ctx.globalAlpha = 0.45 + (i % 3) * 0.18;
    if (mode === 'rain') rect(ctx, x, y, 1, 5, color);
    else if (mode === 'ember') rect(ctx, x, y, 2, 2, color);
    else rect(ctx, x, y, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1, color);
  }
  ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------------ */
/* Ten original era backdrops                                         */
/* ------------------------------------------------------------------ */

function backdropQuebrada(ctx, cam, t, time) {
  skyBands(ctx, ['#191b38', '#362a50', '#693a58', '#a55457', '#df805c', '#f5bd75'], 122);
  drawSun(ctx, 250, 61, 24, '#ffe09a', '#e9986b', time);
  pixelCloud(ctx, 35 - cam * 0.03 % 60, 34, 45, '#f2c8a4', '#8b5868');
  pixelCloud(ctx, 170 - cam * 0.04 % 80, 28, 38, '#e9b08f', '#7a4d61');
  ridges(ctx, cam, 128, '#44566c', '#8193a0', 0.12, 1.1, 27);
  ridges(ctx, cam, 140, '#34565c', '#62827b', 0.24, 2.4, 20);
  ridges(ctx, cam, 151, '#294944', '#4e7761', 0.42, 3.9, 15);
  // terraced stone terraces and ancient walls
  for (let i = 0; i < 4; i++) {
    const x = 22 + i * 92 - (cam * 0.35) % 92;
    rect(ctx, x, 137, 58, 5, '#8e7757'); rect(ctx, x + 4, 142, 50, 4, '#695846');
    rect(ctx, x + 8, 130, 5, 7, '#b49b6c'); rect(ctx, x + 40, 126, 4, 11, '#a98e63');
    rect(ctx, x + 23, 133, 8, 4, '#c7ad75');
    rect(ctx, x + 10, 128, 2, 2, '#4f8d63');
  }
  // jungle edge
  for (let i = 0; i < 5; i++) tree(ctx, 30 + i * 78 - (cam * 0.58) % 78, 152, 0.72 + (i % 2) * 0.1, '#224b40', '#5b473a', '#e2a85b');
  rect(ctx, 0, 148, W, 8, '#213d39');
  particles(ctx, time, ['#ffd36d', '#b6ef9b'], 12, 'float');
}

function backdropPuerto(ctx, cam, t, time) {
  skyBands(ctx, ['#14263a', '#203c52', '#3d5d6a', '#8b7476', '#d29a78', '#f0c18a'], 118);
  drawSun(ctx, 242, 72, 18, '#ffe2a1', '#d79070', time);
  pixelCloud(ctx, 145 - cam * 0.03 % 60, 30, 42, '#d7aa9b', '#725c69');
  pixelCloud(ctx, 32 - cam * 0.02 % 70, 44, 34, '#c99a91', '#6c5664');
  // river and reflection
  rect(ctx, 0, 105, W, 30, '#284a5a');
  for (let i = 0; i < 30; i++) {
    const x = (i * 37 + Math.sin(t + i) * 12 - cam * 0.12) % W;
    rect(ctx, (x + W) % W, 108 + (i % 9) * 3, 12 + (i % 4) * 6, 1, i % 3 ? '#487786' : '#b08a74');
  }
  for (let i = 0; i < 7; i++) rect(ctx, 222 + Math.sin(t * 2 + i) * 3, 103 + i * 4, 24 - i * 2, 1, '#e6b585');
  // galleon silhouette
  const gx = 176 - (cam * 0.15) % 80;
  rect(ctx, gx, 95, 38, 7, '#2b2838'); rect(ctx, gx + 5, 90, 28, 5, '#3a3040');
  rect(ctx, gx + 18, 66, 2, 25, '#2b2838'); rect(ctx, gx + 8, 73, 1, 18, '#3a3442'); rect(ctx, gx + 29, 76, 1, 15, '#3a3442');
  rect(ctx, gx + 12, 69, 12, 13, '#d9c4a0'); rect(ctx, gx + 24, 75, 10, 9, '#c7ad86');
  rect(ctx, gx + 6, 80, 8, 8, '#c2ae8f');
  rect(ctx, gx + 18, 64, 9, 2, '#b56054');
  // colonial skyline
  for (let i = 0; i < 7; i++) {
    const x = i * 62 - (cam * 0.38) % 62 - 15;
    const h = 26 + (i % 3) * 12;
    building(ctx, x, 147 - h, 48, h, i % 2 ? '#77665e' : '#8c7260', '#3a343a', '#e4b66d', true, 3);
    rect(ctx, x + 6, 147 - h - 8, 9, 8, '#7f675a');
    if (i % 2 === 0) { rect(ctx, x + 20, 132, 14, 15, '#3d353d'); rect(ctx, x + 23, 128, 8, 5, '#7e665a'); rect(ctx, x + 26, 136, 3, 6, '#e9ba72'); }
  }
  // fort tower + lighthouse beacon
  rect(ctx, 278 - (cam * 0.5) % 180, 97, 22, 50, '#6c5b56'); rect(ctx, 274, 92, 30, 6, '#4e4748');
  rect(ctx, 284, 84, 10, 9, '#74605a'); rect(ctx, 287, 80, 4, 5, '#e8be76');
  rect(ctx, 0, 146, W, 10, '#2c3c44');
  particles(ctx, time, ['#f3d7a0', '#bd9985'], 8, 'float');
}

function backdropMontes(ctx, cam, t, time) {
  skyBands(ctx, ['#1d4d7c', '#3d79a6', '#74b3c1', '#b9d6b2', '#efd39a'], 118);
  drawSun(ctx, 276, 37, 17, '#fff3c4', '#e7d7a2', time);
  pixelCloud(ctx, 40 - cam * 0.03 % 70, 28, 55, '#f4f1d2', '#95b5b7');
  pixelCloud(ctx, 172 - cam * 0.04 % 80, 44, 48, '#e9edcf', '#7fa4aa');
  ridges(ctx, cam, 118, '#4b7084', '#82a7aa', 0.12, 0.7, 24);
  ridges(ctx, cam, 134, '#416c5e', '#78a27d', 0.25, 2.1, 22);
  ridges(ctx, cam, 147, '#345e4e', '#6c9b6a', 0.4, 3.6, 15);
  // cactus, ceibo trees, chapel
  for (let i = 0; i < 4; i++) {
    const x = 54 + i * 88 - (cam * 0.55) % 88;
    rect(ctx, x, 135, 4, 20, '#5c6943'); rect(ctx, x - 5, 138, 5, 3, '#5c6943'); rect(ctx, x - 5, 130, 3, 9, '#5c6943');
  }
  const tx = 120 - (cam * 0.6) % 150;
  tree(ctx, tx, 153, 0.8, '#2e6650', '#654b3b', '#e75c52');
  rect(ctx, 225 - (cam * 0.52) % 170, 133, 34, 20, '#d4b987'); rect(ctx, 220, 130, 44, 4, '#8d594d');
  rect(ctx, 234, 140, 8, 13, '#5d423d'); rect(ctx, 241, 121, 3, 10, '#73544b'); rect(ctx, 240, 118, 5, 3, '#f6e3a0');
  // banners on poles
  for (let i = 0; i < 4; i++) {
    const x = 74 + i * 68 - (cam * 0.66) % 68;
    rect(ctx, x, 119, 1, 36, '#4f4039'); rect(ctx, x + 1, 120, 12, 8, i % 2 ? '#d9eff4' : '#3d8ec4'); rect(ctx, x + 1, 128, 12, 2, '#f1d27a');
  }
  rect(ctx, 0, 150, W, 5, '#4a6d50');
  particles(ctx, time, ['#f2e6b3', '#e8b05e'], 10, 'wind');
}

function backdropPampa(ctx, cam, t, time) {
  skyBands(ctx, ['#302b45', '#534054', '#866260', '#bd886c', '#e6ba86'], 125);
  pixelCloud(ctx, 18 - cam * 0.02 % 80, 25, 62, '#c89c8e', '#695365');
  pixelCloud(ctx, 140 - cam * 0.03 % 90, 38, 52, '#b48883', '#5d4b60');
  pixelCloud(ctx, 240 - cam * 0.03 % 70, 20, 44, '#d4a594', '#6d5566');
  ridges(ctx, cam, 140, '#5f6358', '#8d9474', 0.1, 1.4, 8);
  rect(ctx, 0, 139, W, 8, '#7a7959');
  // ombu trees + ranches
  for (let i = 0; i < 3; i++) {
    const x = 68 + i * 115 - (cam * 0.3) % 115;
    rect(ctx, x - 3, 117, 6, 24, '#4c3e35'); circle(ctx, x, 110, 19, '#385748'); circle(ctx, x - 10, 116, 13, '#2f4b40'); circle(ctx, x + 11, 115, 14, '#3d5e4c');
  }
  for (let i = 0; i < 3; i++) {
    const x = 26 + i * 118 - (cam * 0.48) % 118;
    rect(ctx, x, 129, 38, 19, '#98745b'); rect(ctx, x - 4, 126, 46, 5, '#6c4a44');
    rect(ctx, x + 8, 137, 8, 11, '#4c3a38'); rect(ctx, x + 25, 135, 6, 6, '#e7ba6c');
    rect(ctx, x + 34, 109, 2, 20, '#51433b');
    rect(ctx, x + 36, 110, 13, 8, i % 2 ? '#ba4742' : '#447fa3'); rect(ctx, x + 36, 118, 13, 2, '#e9d59a');
  }
  // fence posts
  for (let i = 0; i < 18; i++) {
    const x = i * 21 - (cam * 0.62) % 21;
    rect(ctx, x, 145, 2, 13, '#504039'); rect(ctx, x + 2, 149, 19, 1, '#6b5849');
  }
  rect(ctx, 0, 155, W, 8, '#6a7550');
  for (let i = 0; i < 28; i++) {
    const x = (i * 29 - cam * 0.8) % W;
    rect(ctx, (x + W) % W, 149 + (i % 5), 1, 5 + (i % 3), i % 2 ? '#a49a62' : '#c4ac6e');
  }
  particles(ctx, time, ['#d7bd89', '#c98562'], 12, 'wind');
}

function backdropFerrocarril(ctx, cam, t, time) {
  skyBands(ctx, ['#17243a', '#2a3e5b', '#506b7e', '#93aaa3', '#dbc386'], 119);
  drawSun(ctx, 236, 52, 15, '#fff0c0', '#d2b98b', time);
  pixelCloud(ctx, 110 - cam * 0.03 % 80, 34, 50, '#c8d6d1', '#66818a');
  pixelCloud(ctx, 30 - cam * 0.02 % 60, 26, 34, '#b7c8c6', '#59747f');
  ridges(ctx, cam, 128, '#526b79', '#82949a', 0.1, 2.2, 15);
  ridges(ctx, cam, 143, '#3b5b5f', '#63807c', 0.22, 3.1, 10);
  // station + shed
  for (let i = 0; i < 2; i++) {
    const x = 24 + i * 160 - (cam * 0.36) % 160;
    rect(ctx, x, 122, 72, 28, '#7e6658'); rect(ctx, x - 4, 118, 80, 5, '#3b4348');
    rect(ctx, x + 30, 128, 14, 22, '#392f32'); rect(ctx, x + 34, 131, 6, 8, '#e8b965');
    rect(ctx, x + 6, 127, 13, 8, '#d8b37c'); rect(ctx, x + 8, 129, 9, 1, '#543f3b'); rect(ctx, x + 8, 132, 6, 1, '#543f3b');
    for (let k = 0; k < 4; k++) rect(ctx, x + 8 + k * 16, 118, 2, 7, '#2b343a');
    // signal post
    rect(ctx, x + 62, 102, 2, 48, '#3b3e42'); rect(ctx, x + 64, 104, 7, 8, i ? '#7fb3a1' : '#c45d50');
  }
  // steam locomotive silhouette
  const tx = 196 - (cam * 0.42) % 160;
  rect(ctx, tx, 136, 52, 13, '#29313a'); rect(ctx, tx + 34, 127, 16, 15, '#38434c'); rect(ctx, tx + 28, 123, 8, 8, '#29313a');
  circle(ctx, tx + 14, 151, 6, '#1f262d'); circle(ctx, tx + 38, 151, 6, '#1f262d'); circle(ctx, tx + 14, 151, 2, '#a68559'); circle(ctx, tx + 38, 151, 2, '#a68559');
  for (let i = 0; i < 7; i++) rect(ctx, tx + 42 + i * 3, 112 - i * 7 + Math.sin(t * 2 + i) * 2, 5 + i * 2, 4, '#aab4ad');
  // telegraph poles
  for (let i = 0; i < 7; i++) {
    const x = i * 54 - (cam * 0.55) % 54;
    rect(ctx, x, 113, 2, 36, '#4d4741'); rect(ctx, x - 5, 117, 12, 2, '#4d4741');
  }
  rect(ctx, 0, 148, W, 8, '#4a4d45');
  // rails and sleepers
  for (let x = -((cam * 0.8) % 12); x < W; x += 12) rect(ctx, x, 155, 6, 3, '#5f4a3d');
  rect(ctx, 0, 156, W, 1, '#b5b7aa'); rect(ctx, 0, 160, W, 1, '#8a8f87');
  particles(ctx, time, ['#e4d5a6', '#9ea99f'], 10, 'float');
}

function backdropAgro(ctx, cam, t, time) {
  skyBands(ctx, ['#2b223f', '#65364d', '#ae5049', '#e8874f', '#f8c675'], 124);
  drawSun(ctx, 231, 63, 31, '#ffd98b', '#e49258', time);
  pixelCloud(ctx, 28 - cam * 0.02 % 70, 30, 48, '#f0b38a', '#8c5260');
  pixelCloud(ctx, 142 - cam * 0.03 % 90, 44, 40, '#db9c7d', '#7c4b5a');
  ridges(ctx, cam, 139, '#8d5f50', '#c28d62', 0.12, 2.7, 13);
  // wheat rows in layers
  for (let layer = 0; layer < 3; layer++) {
    const base = 132 + layer * 8;
    const color = ['#b88645', '#d3a654', '#e8bf65'][layer];
    rect(ctx, 0, base, W, 24, color);
    for (let i = 0; i < 32; i++) {
      const x = (i * 11 - cam * (0.25 + layer * 0.16) + W * 3) % W;
      rect(ctx, x, base - 4 + (i % 3), 1, 6, shade(color, -0.24));
      rect(ctx, x + 1, base - 5 + (i % 3), 1, 2, '#f4d37c');
    }
  }
  // silos, windmill, estancia
  for (let i = 0; i < 3; i++) {
    const x = 44 + i * 14 - (cam * 0.38) % 160;
    rect(ctx, x, 101 - i * 4, 12, 38 + i * 4, '#b6a27e'); rect(ctx, x + 8, 101 - i * 4, 3, 38 + i * 4, '#806b58'); rect(ctx, x, 100 - i * 4, 12, 3, '#e2bf74');
  }
  const wx = 155 - (cam * 0.48) % 190;
  rect(ctx, wx, 106, 3, 39, '#5b463e'); rect(ctx, wx - 14, 105, 31, 2, '#5b463e'); rect(ctx, wx, 90, 2, 18, '#5b463e');
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8 + t * 0.5;
    rect(ctx, wx + Math.cos(a) * 10, 94 + Math.sin(a) * 10, 3, 3, '#e6c986');
  }
  rect(ctx, 222 - (cam * 0.42) % 200, 125, 48, 23, '#9d6e50'); rect(ctx, 216, 121, 60, 5, '#5c3f3b');
  rect(ctx, 232, 134, 8, 14, '#493737'); rect(ctx, 252, 131, 8, 8, '#e9bd73');
  // birds
  for (let i = 0; i < 5; i++) rect(ctx, 80 + i * 24 + Math.sin(t + i) * 4, 58 + (i % 2) * 7, 4, 1, '#473747');
  rect(ctx, 0, 152, W, 8, '#c59a55');
  particles(ctx, time, ['#ffe09d', '#d89357'], 14, 'wind');
}

function backdropIndustrial(ctx, cam, t, time) {
  skyBands(ctx, ['#10232f', '#1c3943', '#35525a', '#756f5e', '#c18a59'], 122);
  pixelCloud(ctx, 22 - cam * 0.02 % 80, 32, 50, '#889288', '#3f555b');
  pixelCloud(ctx, 168 - cam * 0.03 % 90, 24, 46, '#6e7d7d', '#344a54');
  ridges(ctx, cam, 138, '#314548', '#52645c', 0.1, 1.6, 10);
  // factory halls with sawtooth roofs and chimneys
  for (let i = 0; i < 4; i++) {
    const x = 10 + i * 78 - (cam * 0.4) % 78;
    const h = 30 + (i % 2) * 12;
    building(ctx, x, 144 - h, 58, h, i % 2 ? '#5e4c47' : '#6d564b', '#2e343b', '#e3bc6d', true, 3);
    ctx.fillStyle = '#3b343a';
    for (let k = 0; k < 4; k++) {
      ctx.beginPath(); ctx.moveTo(x + k * 15, 144 - h); ctx.lineTo(x + k * 15 + 8, 144 - h - 7); ctx.lineTo(x + k * 15 + 15, 144 - h); ctx.fill();
    }
    rect(ctx, x + 42, 144 - h - 29, 8, 31, '#4e3d3b'); rect(ctx, x + 44, 144 - h - 31, 4, 4, '#7a5f4e');
    for (let s = 0; s < 4; s++) rect(ctx, x + 44 + Math.sin(t + s + i) * 3, 104 - h - s * 8, 8 + s * 2, 5, '#87918b');
  }
  // elevated railway
  const rx = 134 - (cam * 0.5) % 200;
  rect(ctx, rx, 116, 92, 3, '#2d353b'); rect(ctx, rx + 6, 119, 3, 23, '#343c42'); rect(ctx, rx + 72, 119, 3, 23, '#343c42');
  rect(ctx, rx + 18, 108, 34, 8, '#27323a'); rect(ctx, rx + 22, 104, 11, 5, '#3f4d54'); rect(ctx, rx + 44, 104, 6, 5, '#3f4d54');
  rect(ctx, rx + 34, 110, 3, 3, '#e1bd70');
  // poster wall + cables
  rect(ctx, 248 - (cam * 0.56) % 210, 127, 34, 23, '#7b6b58'); rect(ctx, 252, 130, 15, 10, '#d8b16d'); rect(ctx, 254, 132, 11, 2, '#684b43');
  for (let i = 0; i < 4; i++) rect(ctx, 30 + i * 73 - (cam * 0.34) % 73, 82 + (i % 2) * 4, 2, 24, '#26333a');
  ctx.strokeStyle = '#26333a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 96); ctx.lineTo(110, 102); ctx.lineTo(230, 94); ctx.lineTo(320, 101); ctx.stroke();
  rect(ctx, 0, 148, W, 8, '#343d42');
  particles(ctx, time, ['#d8b77c', '#7c8e88'], 12, 'float');
}

function backdropOficina(ctx, cam, t, time) {
  skyBands(ctx, ['#080d20', '#0f1732', '#1b2946', '#2e3f5a', '#4e5368'], 121);
  // stars and moon
  for (let i = 0; i < 28; i++) rect(ctx, (i * 61) % W, 8 + (i * 37) % 62, 1, 1, i % 3 ? '#b9c6d7' : '#f0d88c');
  circle(ctx, 263, 38, 14, '#d8d7c4'); circle(ctx, 269, 35, 11, '#101a34'); rect(ctx, 253, 33, 5, 2, '#f0e7b5');
  // skyline blocks
  for (let i = 0; i < 8; i++) {
    const x = i * 48 - (cam * 0.34) % 48 - 12;
    const h = 34 + (i * 7 % 3) * 15;
    building(ctx, x, 146 - h, 39, h, i % 2 ? '#27334a' : '#303c50', '#131d31', '#e2bf6b', true, 4);
    if (i % 3 === 0) { rect(ctx, x + 14, 146 - h - 7, 12, 7, '#3a4558'); rect(ctx, x + 19, 146 - h - 13, 2, 6, '#66707d'); }
  }
  // giant archive stamp / clock motif
  const sx = 172 - (cam * 0.46) % 210;
  circle(ctx, sx, 96, 34, '#141d31'); circle(ctx, sx, 96, 28, '#3d4455'); circle(ctx, sx, 96, 22, '#bea668');
  rect(ctx, sx - 2, 80, 4, 18, '#30323b'); rect(ctx, sx + 1, 95, 12, 4, '#30323b'); circle(ctx, sx, 96, 3, '#30323b');
  for (let i = 0; i < 12; i++) { const a = (Math.PI * 2 * i) / 12; rect(ctx, sx + Math.cos(a) * 25, 96 + Math.sin(a) * 25, 2, 2, '#e7d192'); }
  // searchlight beams
  ctx.fillStyle = 'rgba(238, 210, 132, 0.09)';
  ctx.beginPath(); ctx.moveTo(36, 128); ctx.lineTo(86, 0); ctx.lineTo(114, 0); ctx.closePath(); ctx.fill();
  // streetlamp + blowing papers
  rect(ctx, 76, 119, 2, 37, '#171d2b'); rect(ctx, 70, 116, 14, 3, '#252f43'); rect(ctx, 75, 112, 4, 4, '#f0d183');
  for (let i = 0; i < 7; i++) {
    const x = (i * 51 + t * (9 + i)) % (W + 20) - 10;
    const y = 76 + (i * 17) % 44 + Math.sin(t * 2 + i) * 5;
    rect(ctx, x, y, 7, 4, '#d8d4c3'); rect(ctx, x + 2, y + 1, 3, 1, '#7f7b72');
  }
  rect(ctx, 0, 148, W, 8, '#222b40');
  particles(ctx, time, ['#d9d2b7', '#9ba5b5'], 10, 'rain');
}

function backdropBombo(ctx, cam, t, time) {
  skyBands(ctx, ['#281b3a', '#4e2a44', '#8b4042', '#c76743', '#efaa59'], 122);
  drawSun(ctx, 59, 54, 25, '#ffe1a0', '#dc8a58', time);
  pixelCloud(ctx, 120 - cam * 0.02 % 80, 28, 52, '#d8967f', '#784555');
  // balcony buildings with flags
  for (let i = 0; i < 5; i++) {
    const x = i * 68 - (cam * 0.36) % 68 - 10;
    const h = 41 + (i % 2) * 11;
    building(ctx, x, 148 - h, 55, h, i % 2 ? '#7e5a55' : '#936052', '#3a303d', '#f1c977', true, 4);
    rect(ctx, x + 3, 148 - h + 20, 49, 4, '#4d3944'); rect(ctx, x + 5, 148 - h + 20, 2, 13, '#4d3944'); rect(ctx, x + 48, 148 - h + 20, 2, 13, '#4d3944');
    rect(ctx, x + 8, 148 - h - 15, 1, 17, '#463743'); rect(ctx, x + 9, 148 - h - 15, 15, 9, i % 2 ? '#d9edf4' : '#6ba8cf'); rect(ctx, x + 9, 148 - h - 6, 15, 2, '#f3d67e');
  }
  // crowd silhouettes along midground
  for (let i = 0; i < 22; i++) {
    const x = (i * 17 - cam * 0.56) % (W + 20);
    const xx = (x + W + 20) % (W + 20) - 10;
    const bob = Math.sin(t * 3 + i) * 1.5;
    circle(ctx, xx, 143 + bob, 4, '#302a35'); rect(ctx, xx - 4, 147 + bob, 9, 10, i % 3 ? '#3c303b' : '#49323c');
    if (i % 4 === 0) circle(ctx, xx + 5, 145 + bob, 5, '#ae6f40');
  }
  // streamers and confetti
  for (let i = 0; i < 11; i++) {
    const x = (i * 37 + Math.sin(t + i) * 6) % W;
    rect(ctx, x, 16 + (i * 13) % 60, 2, 6 + (i % 3) * 2, ['#f5d987', '#6cb2d2', '#e56e67'][i % 3]);
  }
  rect(ctx, 0, 149, W, 8, '#513943');
  particles(ctx, time, ['#f7d277', '#e87868', '#8cc9dd'], 22, 'float');
}

function backdropGrieta(ctx, cam, t, time) {
  skyBands(ctx, ['#070b20', '#11173a', '#22224d', '#3d2d58', '#273b58'], 122);
  // digital grid horizon
  for (let i = 0; i < 12; i++) rect(ctx, 0, 112 + i * 4, W, 1, i % 2 ? '#1e3d57' : '#2b355a');
  // split neon crack in the sky
  ctx.strokeStyle = '#50e6f0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(166, 0); ctx.lineTo(158, 24); ctx.lineTo(174, 37); ctx.lineTo(152, 62); ctx.lineTo(164, 80); ctx.stroke();
  ctx.strokeStyle = '#ff5079'; ctx.beginPath(); ctx.moveTo(174, 0); ctx.lineTo(181, 22); ctx.lineTo(165, 37); ctx.lineTo(185, 63); ctx.lineTo(175, 82); ctx.stroke();
  ctx.strokeStyle = '#ffd266'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(168, 5); ctx.lineTo(162, 24); ctx.lineTo(178, 37); ctx.lineTo(158, 61); ctx.stroke();
  // fractured skyline
  for (let i = 0; i < 8; i++) {
    const x = i * 45 - (cam * 0.34) % 45 - 12;
    const h = 35 + (i * 11 % 4) * 10;
    building(ctx, x, 148 - h, 36, h, i % 2 ? '#1d2742' : '#24304a', '#0c1327', i % 3 ? '#5ce6ee' : '#ffd266', true, 4);
    if (i % 2 === 0) rect(ctx, x + 6, 148 - h - 6, 18, 6, '#3d2f58');
  }
  // giant screens and floating shards
  const sx = 225 - (cam * 0.45) % 170;
  rect(ctx, sx, 92, 54, 36, '#10172f'); rect(ctx, sx + 3, 95, 48, 28, '#1a3150'); rect(ctx, sx + 7, 99, 18, 2, '#61dbe8'); rect(ctx, sx + 7, 104, 30, 2, '#ff5d80'); rect(ctx, sx + 7, 109, 22, 2, '#f4cb69'); rect(ctx, sx + 26, 125, 2, 9, '#2a334f');
  for (let i = 0; i < 9; i++) {
    const x = (i * 39 + Math.sin(t * 0.9 + i) * 8) % W;
    const y = 30 + (i * 23) % 65 + Math.cos(t + i) * 4;
    rect(ctx, x, y, 3, 6, i % 2 ? '#50d6e4' : '#ff587d');
    rect(ctx, x + 1, y + 1, 1, 2, '#f7eecc');
  }
  rect(ctx, 0, 148, W, 8, '#1b2138');
  particles(ctx, time, ['#5de4ed', '#ff5e82', '#f6d16e'], 20, 'float');
}

export const ERA_ART_THEMES = ['quebrada', 'puerto', 'montes-del-norte', 'pampa-partida', 'ferrocarril', 'agroexportacion', 'ciudad-industrial', 'oficina-nocturna', 'avenida-del-bombo', 'arena-de-la-grieta'];

export function drawWorldBackdrop(ctx, level, camera = 0, time = 0) {
  const t = time / 1000;
  const theme = level?.theme || 'quebrada';
  switch (theme) {
    case 'puerto': backdropPuerto(ctx, camera, t, time); break;
    case 'montes-del-norte': backdropMontes(ctx, camera, t, time); break;
    case 'pampa-partida': backdropPampa(ctx, camera, t, time); break;
    case 'ferrocarril': backdropFerrocarril(ctx, camera, t, time); break;
    case 'agroexportacion': backdropAgro(ctx, camera, t, time); break;
    case 'ciudad-industrial': backdropIndustrial(ctx, camera, t, time); break;
    case 'oficina-nocturna': backdropOficina(ctx, camera, t, time); break;
    case 'avenida-del-bombo': backdropBombo(ctx, camera, t, time); break;
    case 'arena-de-la-grieta': backdropGrieta(ctx, camera, t, time); break;
    default: backdropQuebrada(ctx, camera, t, time);
  }
  // atmospheric top glow / hard pixel frame
  const glow = ctx.createLinearGradient(0, 0, 0, 70);
  glow.addColorStop(0, 'rgba(4, 8, 20, 0.35)'); glow.addColorStop(1, 'rgba(4, 8, 20, 0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, 70);
}

function groundSurface(ctx, theme, x, y, width, time) {
  const t = Math.floor(time / 160);
  const configs = {
    quebrada: ['#b2cd80', '#6f9b4e', '#385a42', '#243f36'],
    puerto: ['#d0b890', '#87745f', '#47474b', '#2f3439'],
    'montes-del-norte': ['#dfc382', '#af9559', '#556442', '#364938'],
    'pampa-partida': ['#c1b277', '#858257', '#45503c', '#303c32'],
    ferrocarril: ['#b0a48c', '#726e68', '#3c4547', '#283234'],
    agroexportacion: ['#ecc975', '#b3844e', '#60513f', '#403d36'],
    'ciudad-industrial': ['#a7977d', '#685f58', '#353b41', '#252d34'],
    'oficina-nocturna': ['#8290a8', '#424d65', '#252e42', '#171e30'],
    'avenida-del-bombo': ['#dfad77', '#986d52', '#513d42', '#352b35'],
    'arena-de-la-grieta': ['#7d7b9c', '#3f4460', '#242a43', '#161b30'],
  };
  const c = configs[theme] || configs.quebrada;
  rect(ctx, x, y, width, 1, c[0]);
  rect(ctx, x, y + 1, width, 2, c[1]);
  rect(ctx, x, y + 3, width, 3, c[2]);
  rect(ctx, x, y + 6, width, 20, c[3]);
  // dark contact seam and layered grime for depth
  rect(ctx, x, y + 4, width, 1, shade(c[2], -0.16));
  rect(ctx, x, y + 12, width, 1, shade(c[3], -0.18));
  for (let wx = 0; wx < width; wx += 12) {
    const sx = Math.round(x + wx);
    if (sx < -12 || sx > W + 12) continue;
    const variant = (wx * 7 + 3) % 11;
    if (theme === 'ferrocarril') {
      rect(ctx, sx + 1, y + 1, 8, 2, '#66483e'); rect(ctx, sx + 3, y + 2, 4, 1, '#dcc48d'); rect(ctx, sx + 1, y + 8, 11, 1, '#6b7779');
    } else if (theme === 'agroexportacion') {
      rect(ctx, sx + 1, y - 2 - (variant % 2), 1, 5, c[1]); rect(ctx, sx + 4, y - 4, 1, 7, '#f0d07a'); rect(ctx, sx + 8, y - 1, 1, 4, c[0]);
    } else if (theme === 'avenida-del-bombo') {
      rect(ctx, sx, y + 7, 1, 8, c[1]); rect(ctx, sx + 7, y + 3, 1, 11, c[1]); rect(ctx, sx + 3 + (variant % 3), y + 12, 4, 1, '#eecb78');
      if (variant > 7) rect(ctx, sx + 2, y - 2, 3, 2, '#e8756d'); if (variant < 3) rect(ctx, sx + 9, y - 3, 2, 3, '#79c7dc');
    } else if (theme === 'arena-de-la-grieta') {
      rect(ctx, sx + 3, y + 4, 2, 1, '#61dfe9'); rect(ctx, sx + 9, y + 8, 3, 1, '#ff5c84'); if (variant % 4 === 0) rect(ctx, sx + 5, y + 13, 1, 5, '#f4cf6e');
    } else if (theme === 'puerto' || theme === 'ciudad-industrial') {
      rect(ctx, sx + 2 + (variant % 4), y + 4, 6, 1, shade(c[1], -0.14)); rect(ctx, sx + 7 - (variant % 3), y + 9, 4, 1, c[1]);
      if (variant === 2) { rect(ctx, sx + 3, y - 4, 3, 4, '#4e3b34'); rect(ctx, sx + 4, y - 5, 1, 1, '#caa56b'); }
    } else if (theme === 'oficina-nocturna') {
      rect(ctx, sx + 1, y + 6, 1, 10, c[1]); rect(ctx, sx + 6, y + 7, 1, 8, c[1]);
      if (variant < 4) rect(ctx, sx + 2, y - 2, 7, 2, '#c9c4b0');
    } else if (theme === 'quebrada' || theme === 'montes-del-norte' || theme === 'pampa-partida') {
      rect(ctx, sx + 2, y - 1, 1, 3, c[1]); rect(ctx, sx + 5, y - 2 - (variant % 2), 1, 4, c[0]); rect(ctx, sx + 8, y - 1, 1, 3, c[1]);
      if (variant % 5 === 0) rect(ctx, sx + 4, y - 3, 2, 2, theme === 'montes-del-norte' ? '#f5d36a' : '#f2d99b');
      if (variant % 7 === 0) rect(ctx, sx + 9, y + 4, 4, 2, shade(c[2], -0.2));
    } else {
      if (variant < 7) rect(ctx, sx + 2, y + 4, 5, 1, c[0]); else rect(ctx, sx + 6, y + 8, 3, 1, c[1]);
    }
    if (t % 5 === 0) rect(ctx, sx + 9, y + 11, 1, 2, c[2]);
  }
}

export function drawGround(ctx, level, camera, time, worldWidth = 1320) {
  const x = -Math.round(camera);
  groundSurface(ctx, level?.theme || 'quebrada', x, FLOOR, Math.max(W + 40, worldWidth), time);
  // trench indicators for level 4
  if (level?.mechanic?.effect === 'trenches') {
    for (const ratio of [0.46, 0.73]) {
      const tx = Math.round(worldWidth * ratio - camera);
      if (tx > -30 && tx < W + 30) {
        rect(ctx, tx - 10, FLOOR - 1, 20, 3, '#171b22'); rect(ctx, tx - 8, FLOOR + 2, 16, 5, '#11151b');
        rect(ctx, tx - 9, FLOOR, 2, 4, '#8c6c52'); rect(ctx, tx + 7, FLOOR, 2, 4, '#8c6c52');
        for (let i = 0; i < 3; i++) rect(ctx, tx - 6 + i * 5, FLOOR + 4, 2, 2, '#f0bf67');
      }
    }
  }
}

export function drawPlatform(ctx, platform, level, camera, time) {
  const x = Math.round(platform.x - camera);
  if (x + platform.w < -4 || x > W + 4) return;
  const theme = level?.theme || 'quebrada';
  const wood = theme === 'quebrada' || theme === 'puerto' || theme === 'montes-del-norte' || theme === 'pampa-partida' || theme === 'agroexportacion';
  const metal = theme === 'ciudad-industrial' || theme === 'oficina-nocturna' || theme === 'arena-de-la-grieta';
  if (metal) {
    rect(ctx, x, platform.y, platform.w, 6, '#26323f'); rect(ctx, x, platform.y, platform.w, 2, '#aeb8b0');
    rect(ctx, x, platform.y + 2, platform.w, 1, '#586778');
    for (let i = 4; i < platform.w - 4; i += 8) rect(ctx, x + i, platform.y + 4, 2, 2, '#e2c378');
    rect(ctx, x + 6, platform.y + 6, 3, FLOOR - platform.y - 6, '#1a222c'); rect(ctx, x + platform.w - 9, platform.y + 6, 3, FLOOR - platform.y - 6, '#1a222c');
  } else if (wood) {
    rect(ctx, x, platform.y, platform.w, 5, '#8d593d'); rect(ctx, x, platform.y, platform.w, 2, '#e3bd72');
    rect(ctx, x, platform.y + 4, platform.w, 2, '#4f362f');
    for (let i = 5; i < platform.w - 3; i += 10) rect(ctx, x + i, platform.y + 2, 2, 2, '#54382f');
    rect(ctx, x + 5, platform.y + 6, 3, FLOOR - platform.y - 6, '#49342f');
    if (platform.w > 50) rect(ctx, x + platform.w - 9, platform.y + 6, 3, FLOOR - platform.y - 6, '#49342f');
    if (theme === 'quebrada' || theme === 'montes-del-norte') {
      const sway = Math.sin((time / 500) + platform.x) > 0 ? 1 : 0;
      rect(ctx, x + 12 + sway, platform.y - 3, 1, 3, '#49805b'); rect(ctx, x + 18 - sway, platform.y - 4, 1, 4, '#75aa67');
    }
  } else {
    rect(ctx, x, platform.y, platform.w, 6, '#3a4248'); rect(ctx, x, platform.y, platform.w, 2, '#c1b49a');
    rect(ctx, x, platform.y + 4, platform.w, 2, '#202a32');
  }
}

export function drawCheckpoint(ctx, x, activated, camera, time) {
  const sx = Math.round(x - camera);
  if (sx < -12 || sx > W + 12) return;
  const pulse = Math.sin(time / 180) > 0;
  rect(ctx, sx, FLOOR - 31, 2, 31, '#2b2329');
  rect(ctx, sx + 2, FLOOR - 30, 13, 8, '#232b35');
  rect(ctx, sx + 3, FLOOR - 29, 11, 6, activated ? '#59e2c3' : '#53616a');
  rect(ctx, sx + 4, FLOOR - 28, 4, 2, activated ? '#d6fff2' : '#8a999b');
  if (activated) {
    ctx.globalAlpha = pulse ? 0.25 : 0.12; rect(ctx, sx - 4, FLOOR - 34, 22, 18, '#59e2c3'); ctx.globalAlpha = 1;
    rect(ctx, sx + 15, FLOOR - 31, 4, 2, '#e9c56f'); if (pulse) rect(ctx, sx + 19, FLOOR - 33, 2, 6, '#e9c56f');
  }
}

export function drawPickup(ctx, pickup, camera, time) {
  const x = Math.round(pickup.x - camera);
  if (x < -18 || x > W + 18) return;
  const bob = Math.round(Math.sin(time / 260 + pickup.x) * 2);
  const y = FLOOR - 17 + bob;
  let color = '#7de5ff'; let glyph = 'W';
  if (pickup.type === 'powerup') {
    if (pickup.id === 'speed') { color = '#ffd166'; glyph = '»'; }
    else if (pickup.id === 'shield') { color = '#62e6c6'; glyph = '◇'; }
    else { color = '#ff7b72'; glyph = '+'; }
  } else if (pickup.id === 'laser') { color = '#f29bff'; glyph = 'L'; }
  else if (pickup.id === 'flame') { color = '#ff9d42'; glyph = 'F'; }
  else if (pickup.id === 'rocket') { color = '#ff675f'; glyph = 'R'; }
  ctx.globalAlpha = 0.16 + (Math.sin(time / 240 + pickup.x) + 1) * 0.05;
  circle(ctx, x, y + 6, 11, color);
  ctx.globalAlpha = 1;
  rect(ctx, x - 7, y - 1, 15, 15, '#121b29'); rect(ctx, x - 6, y, 13, 13, shade(color, -0.35)); rect(ctx, x - 4, y + 2, 9, 9, color);
  rect(ctx, x - 4, y + 2, 9, 2, shade(color, 0.42)); rect(ctx, x - 4, y + 9, 9, 2, shade(color, -0.3));
  rect(ctx, x - 2, y + 5, 5, 3, '#15212b'); rect(ctx, x - 1, y + 5, 3, 1, color);
  if (glyph === '+') { rect(ctx, x - 1, y + 3, 3, 7, '#f9f0d2'); rect(ctx, x - 4, y + 5, 9, 3, '#f9f0d2'); }
  else { ctx.fillStyle = '#15212b'; ctx.font = '6px monospace'; ctx.fillText(glyph, x - 2, y + 8); }
}

/* ------------------------------------------------------------------ */
/* Characters and foes                                                */
/* ------------------------------------------------------------------ */

function drawOutlineRect(ctx, x, y, w, h, color, outline = '#111722') {
  rect(ctx, x - 1, y - 1, w + 2, h + 2, outline);
  rect(ctx, x, y, w, h, color);
}

function weaponColors(weaponId) {
  return {
    standard: { body: '#d9dce4', dark: '#596470', trim: '#f2c766', muzzle: '#ffe7a0' },
    spread: { body: '#9bdcf0', dark: '#3a637d', trim: '#e8faff', muzzle: '#c6f6ff' },
    laser: { body: '#e989d8', dark: '#673a78', trim: '#ffd3f8', muzzle: '#ff9cea' },
    flame: { body: '#e19a53', dark: '#633c32', trim: '#ffd66c', muzzle: '#ff9b42' },
    rocket: { body: '#d86b59', dark: '#59343d', trim: '#ffd77d', muzzle: '#ffde8c' },
  }[weaponId] || { body: '#d9dce4', dark: '#596470', trim: '#f2c766', muzzle: '#ffe7a0' };
}

function drawHeroWeapon(ctx, { sx, top, crouch, facing, weaponId, weapon, bodyColor, outline, aimUp, aimDown, shotFlash }) {
  const gunY = top + (crouch ? 11 : 14);
  const dir = aimUp ? -1 : aimDown ? 1 : 0;
  const gunX = sx + facing * 5;
  rect(ctx, sx + facing * 3 - 2, gunY - 2, 6, 5, outline); rect(ctx, sx + facing * 4 - 2, gunY - 1, 4, 3, bodyColor);
  const drawGun = (x, y, horizontal) => {
    if (horizontal) {
      rect(ctx, x, y - 2, facing > 0 ? 13 : -13, 5, outline);
      rect(ctx, x, y - 1, facing > 0 ? 12 : -12, 3, weapon.body);
      rect(ctx, x + (facing > 0 ? 1 : -6), y, 5, 1, weapon.dark);
      rect(ctx, x + (facing > 0 ? 7 : -10), y - 1, 3, 2, weapon.trim);
    } else {
      rect(ctx, x - 2, y - (dir < 0 ? 10 : -9), 5, 12, outline);
      rect(ctx, x - 1, y - (dir < 0 ? 9 : -10), 3, 10, weapon.body);
      rect(ctx, x, y - (dir < 0 ? 9 : -10), 1, 4, weapon.trim);
    }
  };
  if (weaponId === 'spread') { drawGun(gunX, gunY + dir * 2, dir === 0); rect(ctx, gunX + facing * 10, gunY + 2, facing * 2, 2, weapon.dark); }
  else if (weaponId === 'laser') { drawGun(gunX, gunY + dir * 2, dir === 0); rect(ctx, gunX + facing * 2, gunY - 5, 5, 2, '#ffd3f8'); }
  else if (weaponId === 'flame') { drawGun(gunX - facing, gunY + dir * 2, dir === 0); rect(ctx, gunX + facing * 7, gunY + 1, facing * 3, 4, '#d48545'); }
  else if (weaponId === 'rocket') { drawGun(gunX - facing, gunY + dir * 2, dir === 0); rect(ctx, gunX + facing * 1, gunY - 4, facing * 8, 2, '#e6c489'); }
  else drawGun(gunX, gunY + dir * 2, dir === 0);
  if (shotFlash > 0) {
    const mx = dir === 0 ? gunX + facing * 13 : gunX;
    const my = dir === 0 ? gunY : gunY + dir * 11;
    rect(ctx, mx - 2, my - 2, 5, 5, '#fff2b5'); rect(ctx, mx, my - 4, 1, 9, '#ffc45d'); rect(ctx, mx - 4, my, 9, 1, '#ffc45d');
  }
}

function drawHeroShield(ctx, sx, by, shield) {
  if (!(shield > 0)) return;
  ctx.strokeStyle = '#76f0d7'; ctx.lineWidth = 1; ctx.globalAlpha = 0.65;
  ctx.strokeRect(sx - 11, by - 34, 22, 36); ctx.strokeRect(sx - 8, by - 37, 16, 42); ctx.globalAlpha = 1;
  rect(ctx, sx - 9, by - 35, 3, 2, '#d8fff4'); rect(ctx, sx + 7, by - 27, 2, 4, '#d8fff4');
}

export function drawHeroSprite(ctx, hero, p, camera, time, options = {}) {
  const { weaponId = 'standard', aimUp = false, aimDown = false, outline = '#111722' } = options;
  const visual = hero.visual || HERO_VISUALS[hero.id] || HERO_VISUALS.malena;
  if (!p.dying && p.invulnerable > 0 && Math.floor(time / 70) % 2 === 0) return;
  const sx = Math.round(p.x + p.w / 2 - camera);
  const by = Math.round(p.y + p.h);
  const facing = p.facing >= 0 ? 1 : -1;
  const running = p.onGround && Math.abs(p.animTime) > 0.01 && !p.crouching && !p.dying;
  const step = running ? (Math.floor(p.animTime * 1.35) % 2 ? 1 : -1) : 0;
  const bodyColor = hero.color || '#62e6c6';
  const dark = shade(bodyColor, -0.38);
  const light = shade(bodyColor, 0.3);
  const weapon = weaponColors(weaponId);
  const crouch = p.crouching || p.h <= 15;
  const jump = !p.onGround && !p.dying;
  const bob = jump ? -1 : (p.onGround && !crouch ? Math.round(Math.sin(time / 180) * 0.7) : 0);
  const top = by - (crouch ? 21 : 28) + bob;
  const legY = by - (crouch ? 5 : 8);
  const tilt = p.dying ? Math.max(0, 0.7 - (p.invulnerable || 0)) : 0;

  if (drawHeroSpriteImage(ctx, hero, p, camera, time, options)) {
    ctx.save();
    ctx.translate(sx, by);
    ctx.scale(1.25, 1.25);
    ctx.translate(-sx, -by);
    drawHeroWeapon(ctx, { sx, top, crouch, facing, weaponId, weapon, bodyColor, outline, aimUp, aimDown, shotFlash: p.shotFlash });
    drawHeroShield(ctx, sx, by, options.shield);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(sx, by);
  if (p.dying) ctx.rotate(-facing * 0.55);
  ctx.scale(1.25, 1.25);
  ctx.translate(-sx, -by);

  // contact shadow
  ctx.globalAlpha = p.dying ? 0.15 : 0.34;
  rect(ctx, sx - 9, by - 2, 18, 3, '#0b111b');
  ctx.globalAlpha = 1;

  // legs / boots
  const legA = crouch ? 0 : jump ? -2 : step * 2;
  const legB = crouch ? 0 : jump ? 2 : -step * 2;
  rect(ctx, sx - 6 + legA * facing - 1, legY, 5, crouch ? 5 : 8, outline);
  rect(ctx, sx + 1 + legB * facing - 1, legY, 5, crouch ? 5 : 8, outline);
  const bootColor = visual.silhouette === 'rail-overalls' ? '#4a3d58' : '#2e3a52';
  rect(ctx, sx - 5 + legA * facing, legY, 4, crouch ? 4 : 7, bootColor);
  rect(ctx, sx + 2 + legB * facing, legY, 4, crouch ? 4 : 7, bootColor);
  rect(ctx, sx - 6 + legA * facing, by - 3, 6, 3, outline); rect(ctx, sx + 1 + legB * facing, by - 3, 6, 3, outline);
  rect(ctx, sx - 5 + legA * facing, by - 3, 4, 2, '#c49158'); rect(ctx, sx + 2 + legB * facing, by - 3, 4, 2, '#c49158');

  // Large, character-specific back gear adds a readable silhouette at gameplay scale.
  if (visual.backGear === 'tool-pack') {
    rect(ctx, sx - facing * 8 - 6, top + 4, 9, 13, outline); rect(ctx, sx - facing * 8 - 5, top + 5, 7, 11, '#8a5942');
    rect(ctx, sx - facing * 8 - 3, top + 7, 3, 5, visual.accent); rect(ctx, sx - facing * 8 - 4, top + 13, 5, 2, '#d7e8d2');
  } else if (visual.backGear === 'messenger-bag') {
    rect(ctx, sx - facing * 7 - 5, top + 7, 9, 11, outline); rect(ctx, sx - facing * 7 - 4, top + 8, 7, 9, '#9b7147');
    rect(ctx, sx - facing * 7 - 3, top + 10, 5, 2, visual.accent); rect(ctx, sx - facing * 7 - 2, top + 14, 4, 2, '#e8d4a9');
  } else if (visual.backGear === 'tool-roll') {
    rect(ctx, sx - facing * 8 - 6, top + 4, 9, 14, outline); rect(ctx, sx - facing * 8 - 5, top + 5, 7, 12, '#7f4e3e');
    rect(ctx, sx - facing * 8 - 4, top + 7, 5, 2, '#e7c982'); rect(ctx, sx - facing * 8 - 4, top + 12, 5, 2, '#e7c982');
  }

  // torso / poncho / overalls
  const torsoY = top + 9;
  rect(ctx, sx - 6, torsoY - 1, 12, crouch ? 10 : 11, outline);
  rect(ctx, sx - 5, torsoY, 10, crouch ? 8 : 9, bodyColor);
  rect(ctx, sx - 5, torsoY, 3, crouch ? 8 : 9, dark);
  rect(ctx, sx - 2, torsoY + 2, 4, 2, light);
  if (visual.silhouette === 'field-jacket') {
    // Broad collar, woven scarf, field pouches and a bright repair-kit clasp.
    rect(ctx, sx - facing * 6 - 4, torsoY - 1, 9, 4, '#f5e5bb'); rect(ctx, sx - facing * 9 - 3, torsoY + 2, 7, 2, '#c9e8d8');
    rect(ctx, sx - 1, torsoY + 4, 2, 5, '#234650'); rect(ctx, sx - 5, torsoY + 5, 3, 3, '#f5d477');
    rect(ctx, sx + 3, torsoY + 7, 2, 2, '#eb8d5a');
  } else if (visual.silhouette === 'sweeping-poncho') {
    // A wide, striped hem reads differently from the fitted jacket and overalls.
    rect(ctx, sx - 7, torsoY + 6, 14, 4, outline); rect(ctx, sx - 6, torsoY + 6, 12, 3, bodyColor);
    rect(ctx, sx - 6, torsoY + 1, 12, 3, '#f0d394'); rect(ctx, sx - 7, torsoY + 5, 14, 2, '#b48746');
    rect(ctx, sx + facing * 4 - 3, torsoY + 2, 5, 6, '#5d4b3a'); rect(ctx, sx + facing * 4 - 2, torsoY + 3, 3, 3, visual.accent);
    rect(ctx, sx - facing * 1, torsoY, 2, 8, '#d8b272');
  } else if (visual.silhouette === 'rail-overalls') {
    // Double straps, square bib, tool loops and reinforced knees.
    rect(ctx, sx - 5, torsoY, 3, 10, '#303b4e'); rect(ctx, sx + 2, torsoY, 3, 10, '#303b4e');
    rect(ctx, sx - 3, torsoY + 3, 6, 5, dark); rect(ctx, sx - 2, torsoY + 4, 4, 3, '#39475a');
    rect(ctx, sx - 1, torsoY + 4, 2, 2, visual.accent); rect(ctx, sx + facing * 6, torsoY + 7, 2, 4, '#dfb95d');
    rect(ctx, sx - 5, by - 8, 4, 2, '#8e5944'); rect(ctx, sx + 2, by - 8, 4, 2, '#8e5944');
  }
  // Belt and chest/shoulder highlights reinforce the silhouette at small scale.
  const beltY = torsoY + (crouch ? 6 : 7);
  rect(ctx, sx - 6, beltY, 12, 2, '#2b2836'); rect(ctx, sx + facing * 2 - 1, beltY, 3, 2, visual.accent);
  rect(ctx, sx - 7, torsoY + 2, 2, 5, light); rect(ctx, sx + 5, torsoY + 2, 2, 5, dark);

  // Face, hair and hero-specific headgear remain legible when the sprite is scaled up.
  const headY = top + 1;
  if (crouch) {
    rect(ctx, sx - facing * 2 - 5, headY + 3, 10, 8, outline);
    rect(ctx, sx - facing * 2 - 4, headY + 4, 8, 6, visual.skin);
    rect(ctx, sx + facing * 2 - 1, headY + 6, 2, 2, '#29232c');
  } else {
    rect(ctx, sx - 6, headY, 12, 11, outline);
    rect(ctx, sx - 5, headY + 1, 10, 9, visual.skin);
    rect(ctx, sx + (facing > 0 ? 2 : -4), headY + 4, 2, 2, '#29232c');
    rect(ctx, sx + (facing > 0 ? 4 : -7), headY + 6, 3, 3, shade(visual.skin, -0.15));
    rect(ctx, sx - facing * 5, headY + 1, 3, 4, visual.hair);
    if (visual.headgear === 'goggles-bandana') {
      rect(ctx, sx - 6, headY - 2, 12, 4, visual.hair); rect(ctx, sx - 7, headY + 1, 14, 2, '#2b2226');
      rect(ctx, sx + facing * 3 - 5, headY, 10, 3, outline);
      rect(ctx, sx + facing * 3 - 4, headY + 1, 3, 1, '#c8fff1'); rect(ctx, sx + facing * 3 + 1, headY + 1, 3, 1, '#c8fff1');
      rect(ctx, sx - facing * 8 - 2, headY + 6, 6, 3, visual.accent); rect(ctx, sx - facing * 8 - 3, headY + 8, 4, 2, '#d8fff2');
    } else if (visual.headgear === 'woven-chullo') {
      rect(ctx, sx - 7, headY - 3, 13, 6, outline); rect(ctx, sx - 6, headY - 2, 11, 4, '#34516e');
      rect(ctx, sx - 5, headY, 9, 2, visual.accent); rect(ctx, sx + facing * 4 - 2, headY + 1, 7, 3, '#24405c');
      rect(ctx, sx + 2, headY - 6, 2, 4, '#f2c45e'); rect(ctx, sx + 1, headY - 7, 4, 2, '#f2c45e');
      rect(ctx, sx - facing * 8 - 2, headY + 7, 6, 3, '#e9bd66');
    } else if (visual.headgear === 'mechanic-cap') {
      rect(ctx, sx - 6, headY - 3, 12, 5, '#4c3d57'); rect(ctx, sx - 7, headY, 14, 3, '#322b41');
      rect(ctx, sx + facing * 2 - 2, headY + 4, 5, 2, visual.accent); rect(ctx, sx + facing * 2 - 1, headY + 6, 2, 2, '#302a3c');
      rect(ctx, sx - facing * 7 - 2, headY + 7, 5, 2, '#c88c61');
    }
  }
  // Small shoulder insignia is a stable identity cue in both run and jump poses.
  rect(ctx, sx - facing * 4 - 1, torsoY + 1, 3, 2, visual.accent);

  // weapon, arm and muzzle
  drawHeroWeapon(ctx, { sx, top, crouch, facing, weaponId, weapon, bodyColor, outline, aimUp, aimDown, shotFlash: p.shotFlash });

  // shield bubble + invulnerability glint
  drawHeroShield(ctx, sx, by, options.shield);
  ctx.restore();
}

export function drawEnemySprite(ctx, enemy, camera, time) {
  const x = Math.round(enemy.x - camera);
  if (x < -54 || x > W + 54) return;
  const y = Math.round(enemy.y);
  const t = time / 1000;
  const phase = enemy.phase || 0;
  const bob = Math.round(Math.sin(t * 6 + phase) * (enemy.kind === 'air' ? 2 : 1));
  const face = enemy.facing >= 0 ? 1 : -1;
  const dark = '#101722';
  if (enemy.isBoss) {
    drawBossSprite(ctx, enemy, x, y, time);
    return;
  }
  const color = enemy.color || '#d36758';
  const type = enemy.typeId || enemy.behavior;
  ctx.globalAlpha = 0.32; rect(ctx, x + 1, FLOOR - 1, enemy.w + 1, 3, '#09111a'); ctx.globalAlpha = 1;

  if (drawEnemyArtwork(ctx, enemy, x, y, t)) return;

  if (enemy.kind === 'air') {
    const wing = Math.sin(t * 13 + phase) > 0 ? 0 : 3;
    rect(ctx, x + 3, y + 3 + bob, enemy.w - 6, enemy.h - 5, dark);
    rect(ctx, x + 4, y + 4 + bob, enemy.w - 8, enemy.h - 7, color);
    rect(ctx, x - 5, y + 2 + wing + bob, 8, 3, color); rect(ctx, x + enemy.w - 3, y + 2 + wing + bob, 8, 3, color);
    rect(ctx, x - 4, y + 3 + wing + bob, 5, 1, '#d9fff6'); rect(ctx, x + enemy.w, y + 3 + wing + bob, 5, 1, '#d9fff6');
    rect(ctx, x + 6, y + 6 + bob, 2, 2, '#fff1b4'); rect(ctx, x + enemy.w - 8, y + 6 + bob, 2, 2, '#fff1b4');
    return;
  }
  if (type === 'truck' || enemy.behavior === 'vehicle-charge') {
    rect(ctx, x, y + 2 + bob, enemy.w, enemy.h - 2, dark);
    rect(ctx, x + 2, y + 4 + bob, enemy.w - 4, enemy.h - 6, color);
    rect(ctx, x + face > 0 ? x + enemy.w - 11 : x + 4, y + 3 + bob, 8, 6, '#e7d6aa');
    rect(ctx, x + 3, y + enemy.h - 3, 5, 4, '#181f2a'); rect(ctx, x + enemy.w - 8, y + enemy.h - 3, 5, 4, '#181f2a');
    rect(ctx, x + 5, y + enemy.h - 2, 2, 2, '#9a7b58'); rect(ctx, x + enemy.w - 6, y + enemy.h - 2, 2, 2, '#9a7b58');
    rect(ctx, x + (face > 0 ? enemy.w - 4 : 1), y + 7, 3, 2, '#ffe4a0');
    return;
  }
  if (type === 'turret' || enemy.behavior === 'turret-burst') {
    rect(ctx, x + 2, y + enemy.h - 4, 10, 4, dark); rect(ctx, x + 4, y + 7, 6, enemy.h - 9, '#445361');
    rect(ctx, x + 1, y + 2, 12, 9, dark); rect(ctx, x + 2, y + 3, 10, 7, color); rect(ctx, x + 4, y + 4, 6, 3, '#eef0d2');
    rect(ctx, x + (face > 0 ? enemy.w - 5 : -4), y + 6, 8, 3, dark); rect(ctx, x + (face > 0 ? enemy.w - 3 : -2), y + 7, 4, 1, '#ffdb79');
    rect(ctx, x + 5, y + 5, 2, 2, '#d74343');
    return;
  }
  if (type === 'shield' || enemy.behavior === 'front-guard') {
    rect(ctx, x + 1, y + 1 + bob, enemy.w - 2, enemy.h - 1, dark);
    rect(ctx, x + 2, y + 3 + bob, enemy.w - 4, enemy.h - 5, color);
    rect(ctx, x + 4, y + 5 + bob, 6, 3, '#e7d7ac'); rect(ctx, x + 7, y + 6 + bob, 2, 1, '#4b3a36');
    rect(ctx, x + (face > 0 ? enemy.w - 5 : 0), y + 4 + bob, 6, enemy.h - 4, '#a9b7c0'); rect(ctx, x + (face > 0 ? enemy.w - 4 : 1), y + 6 + bob, 4, 3, '#e6eff0');
    return;
  }
  if (type === 'paperwork' || enemy.behavior === 'paper-fan') {
    const sway = Math.sin(t * 5 + phase) * 2;
    rect(ctx, x + 2 + sway, y + 1 + bob, enemy.w - 4, enemy.h - 2, dark); rect(ctx, x + 3 + sway, y + 2 + bob, enemy.w - 6, enemy.h - 4, '#e9e1c5');
    rect(ctx, x + 5 + sway, y + 4 + bob, 2, 2, '#3a3640'); rect(ctx, x + enemy.w - 7 + sway, y + 4 + bob, 2, 2, '#3a3640');
    rect(ctx, x + 5 + sway, y + 8 + bob, enemy.w - 10, 1, '#88806c'); rect(ctx, x + 4 + sway, y + 11 + bob, enemy.w - 8, 1, '#88806c');
    rect(ctx, x - 1 + sway, y + 6 + bob, 4, 5, '#d7b87a'); rect(ctx, x + enemy.w - 3 + sway, y + 6 + bob, 4, 5, '#d7b87a');
    return;
  }
  if (type === 'mutant' || enemy.behavior === 'split-on-hit') {
    const squish = Math.sin(t * 5 + phase) > 0 ? 1 : 0;
    circle(ctx, x + enemy.w / 2, y + enemy.h / 2 + bob, 8, dark); circle(ctx, x + enemy.w / 2, y + enemy.h / 2 + bob - 1, 6, color);
    rect(ctx, x + 4, y + 5 + bob, 3, 3, '#efff9c'); rect(ctx, x + enemy.w - 7, y + 6 + bob, 2, 2, '#efff9c');
    rect(ctx, x + 3, y + 1 + squish + bob, 5, 2, '#6c9a4b'); rect(ctx, x + enemy.w - 9, y + 2 - squish + bob, 6, 2, '#6c9a4b');
    return;
  }
  // generic ground foe (patrol / charger / hop / sniper)
  const lean = enemy.behavior === 'charge' ? face * 2 : 0;
  const hop = enemy.behavior === 'hop' ? -Math.round(Math.abs(Math.sin(t * 7 + phase)) * 5) : 0;
  const yy = y + bob + hop;
  rect(ctx, x + 1 + lean, yy + 1, enemy.w - 2, enemy.h - 1, dark);
  rect(ctx, x + 2 + lean, yy + 2, enemy.w - 4, enemy.h - 3, color);
  rect(ctx, x + 4 + lean, yy + 3, enemy.w - 8, 3, '#e7d5a4');
  rect(ctx, x + (face > 0 ? 7 + lean : 3 + lean), yy + 4, 2, 1, '#2a2630');
  rect(ctx, x + 2 + lean, yy + 8, enemy.w - 4, 2, '#24313d');
  if (enemy.behavior === 'hop') { rect(ctx, x + 2, yy + enemy.h, 4, 3, dark); rect(ctx, x + enemy.w - 6, yy + enemy.h, 4, 3, dark); }
  else { rect(ctx, x + 3 + lean, yy + enemy.h - 2, 3, 2, '#1a222c'); rect(ctx, x + enemy.w - 6 + lean, yy + enemy.h - 2, 3, 2, '#1a222c'); }
  if (enemy.behavior === 'aimed-shot') { rect(ctx, x + (face > 0 ? enemy.w : -6), yy + 8, 8, 2, dark); rect(ctx, x + (face > 0 ? enemy.w : -4), yy + 8, 4, 1, '#e8c57a'); }
}

function drawBossSprite(ctx, boss, x, y, time) {
  const face = boss.facing >= 0 ? 1 : -1;
  const color = boss.color || '#c88a55';
  const dark = shade(color, -0.42);
  const light = shade(color, 0.22);
  const outline = '#0d1320';
  const t = time / 1000;
  const bob = Math.round(Math.sin(t * 3 + (boss.bossOrder || 0)) * 2);
  const phase = boss.phases?.length ? Math.min(boss.phases.length - 1, Math.floor((1 - Math.max(0, boss.hp) / boss.maxHp) * boss.phases.length)) : 0;
  const isFinal = (boss.phases?.length || 0) > 0;
  const w = boss.w, h = boss.h;
  ctx.globalAlpha = 0.35; rect(ctx, x - 2, FLOOR - 2, w + 4, 4, '#07101a'); ctx.globalAlpha = 1;
  // aura
  ctx.globalAlpha = 0.12 + (Math.sin(t * 4) + 1) * 0.04;
  circle(ctx, x + w / 2, y + h / 2 + bob, w * 0.78, isFinal ? (phase % 2 ? '#ff5b86' : '#59e5ef') : light);
  ctx.globalAlpha = 1;
  const hasConceptArt = drawBossSpriteImage(ctx, boss, x, y + bob, w, h);
  if (!hasConceptArt) {
    // Preserve the procedural sprite as a fallback while image sheets load or are unavailable.
    // legs/base
    rect(ctx, x + 5, y + h - 4 + bob, 8, 7, outline); rect(ctx, x + w - 13, y + h - 4 + bob, 8, 7, outline);
    rect(ctx, x + 6, y + h - 3 + bob, 6, 5, dark); rect(ctx, x + w - 12, y + h - 3 + bob, 6, 5, dark);
    // torso
    rect(ctx, x + 3, y + 10 + bob, w - 6, h - 10, outline);
    rect(ctx, x + 4, y + 11 + bob, w - 8, h - 13, color);
    rect(ctx, x + 4, y + 11 + bob, 5, h - 13, dark);
    rect(ctx, x + w - 9, y + 12 + bob, 5, h - 15, shade(color, -0.2));
    rect(ctx, x + 9, y + 15 + bob, w - 18, 4, light);
    rect(ctx, x + 7, y + 23 + bob, w - 14, 2, '#202b39');
    rect(ctx, x + w / 2 - 2, y + 18 + bob, 4, 4, '#f3cb6f');
    // arms / cannons
    rect(ctx, x + 1, y + 15 + bob, 7, 12, outline); rect(ctx, x + w - 8, y + 15 + bob, 7, 12, outline);
    rect(ctx, x + 2, y + 16 + bob, 5, 9, dark); rect(ctx, x + w - 7, y + 16 + bob, 5, 9, dark);
    rect(ctx, x - 4, y + 19 + bob, 8, 4, '#3a4552'); rect(ctx, x + w - 4, y + 18 + bob, 8, 4, '#3a4552');
    rect(ctx, x - 4, y + 20 + bob, 3, 2, color); rect(ctx, x + w + 1, y + 19 + bob, 3, 2, color);
    // head
    rect(ctx, x + 8, y + 2 + bob, w - 16, 12, outline);
    rect(ctx, x + 9, y + 3 + bob, w - 18, 10, shade(color, 0.1));
    rect(ctx, x + 11, y + 5 + bob, 4, 3, '#fff0b8'); rect(ctx, x + w - 15, y + 5 + bob, 4, 3, '#fff0b8');
    rect(ctx, x + 13, y + 6 + bob, 2, 2, '#202635'); rect(ctx, x + w - 14, y + 6 + bob, 2, 2, '#202635');
    rect(ctx, x + 12, y + 10 + bob, w - 24, 2, '#4d342f');
    // hat/crown ; final gets two horns
    rect(ctx, x + 8, y + bob, w - 16, 3, '#29313f'); rect(ctx, x + 11, y - 3 + bob, 4, 4, '#f2c55e'); rect(ctx, x + w - 15, y - 3 + bob, 4, 4, '#f2c55e'); rect(ctx, x + w / 2 - 2, y - 4 + bob, 4, 5, '#f2c55e');
    if (isFinal) { rect(ctx, x + 4, y + 2 + bob, 3, 6, '#202f45'); rect(ctx, x + w - 7, y + 2 + bob, 3, 6, '#202f45'); }
    // name tag line / accessory by recognizable motif
    if (boss.name?.includes('Cronófago')) rect(ctx, x + w / 2 - 5, y + 13 + bob, 10, 2, '#d8bd65');
    if (boss.name?.includes('Conquistador') || boss.name?.includes('Virrey')) rect(ctx, x + 10, y + 1 + bob, w - 20, 3, '#9d5a49');
    if (boss.name?.includes('Rosa')) rect(ctx, x + w - 12, y + 16 + bob, 7, 2, '#d5423e');
    if (boss.name?.includes('Lavalle')) rect(ctx, x + 13, y + 1 + bob, w - 26, 3, '#d8d3ba');
    if (boss.name?.includes('Sarmiento')) rect(ctx, x + 12, y + 11 + bob, w - 24, 3, '#e6e0c7');
    if (boss.name?.includes('Tanque')) { rect(ctx, x + 1, y + 29 + bob, w - 2, 7, '#343f38'); rect(ctx, x + w - 13, y + 17 + bob, 15, 4, '#252f2b'); }
  }
  if (boss.name?.includes('Milei')) {
    // Keep the final encounter's phase cue as an overlay on the concept sprite.
    rect(ctx, x + w + 3, y + 14 + bob, 16, 4, '#252d3c');
    for (let i = 0; i < 6; i++) rect(ctx, x + w + 5 + i * 2, y + 14 + bob + (i % 2), 1, 4, '#f6d26b');
    if (phase >= 2) { rect(ctx, x + w + 18, y + 13 + bob, 2, 6, '#ffd36c'); rect(ctx, x + w + 20, y + 15 + bob, 4, 2, '#ffd36c'); }
  }
  // boss health pips above the visible sprite for readability on canvas
  const hpRatio = clamp((boss.hp || 0) / (boss.maxHp || 1), 0, 1);
  const pipY = hasConceptArt ? y + bob + h - getBossSpriteHeight(h) - 8 : y - 8 + bob;
  rect(ctx, x - 1, pipY, w + 2, 3, outline); rect(ctx, x, pipY + 1, Math.round(w * hpRatio), 1, isFinal ? '#ff668c' : '#f5cf71');
}

export function drawProjectile(ctx, bullet, camera, time) {
  const x = Math.round(bullet.x - camera);
  const y = Math.round(bullet.y);
  if (x < -14 || x > W + 14) return;
  const kind = bullet.kind || 'standard';
  ctx.globalAlpha = 0.25; circle(ctx, x, y, kind === 'rocket' ? 6 : 4, bullet.color); ctx.globalAlpha = 1;
  if (kind === 'laser') {
    rect(ctx, x - 8, y - 1, 18, 3, '#ff9dea'); rect(ctx, x - 5, y, 14, 1, '#fff0ff');
    rect(ctx, x - 10, y - 2, 2, 5, '#f5b1ff');
  } else if (kind === 'rocket') {
    rect(ctx, x - 4, y - 2, 10, 4, '#202b39'); rect(ctx, x - 2, y - 1, 8, 2, bullet.color); rect(ctx, x + 4, y - 1, 2, 2, '#fff0a8');
    rect(ctx, x - (bullet.vx > 0 ? 8 : -8), y - 1, 4, 2, '#ffb14b'); rect(ctx, x - (bullet.vx > 0 ? 11 : -11), y - 1, 2, 2, '#ffe89a');
  } else if (kind === 'flame') {
    rect(ctx, x - 3, y - 2, 7, 4, '#ff7a38'); rect(ctx, x - 1, y - 1, 5, 2, '#ffc454'); rect(ctx, x + 2, y, 2, 1, '#fff0a2');
  } else if (kind === 'spread') {
    rect(ctx, x - 3, y - 1, 7, 2, '#8ee8ff'); rect(ctx, x, y - 1, 3, 1, '#f4ffff');
  } else {
    rect(ctx, x - 3, y - 1, 7, 2, '#fff0a8'); rect(ctx, x - 1, y, 3, 1, '#ffffff');
  }
}

export function drawEnemyProjectile(ctx, bullet, camera, time) {
  const x = Math.round(bullet.x - camera), y = Math.round(bullet.y);
  if (x < -12 || x > W + 12) return;
  const s = bullet.size || 2;
  const pulse = 1 + (Math.sin(time / 100 + x) > 0 ? 1 : 0);
  ctx.globalAlpha = 0.25; circle(ctx, x, y, s + 4 * pulse, bullet.color); ctx.globalAlpha = 1;
  rect(ctx, x - s - 1, y - s - 1, s * 2 + 2, s * 2 + 2, '#171b28');
  rect(ctx, x - s, y - s, s * 2, s * 2, bullet.color);
  rect(ctx, x - 1, y - 1, 2, 2, '#fff1bd');
}

export function drawParticle(ctx, particle, camera) {
  const x = Math.round(particle.x - camera), y = Math.round(particle.y);
  ctx.globalAlpha = clamp(particle.life * 2, 0, 1);
  ctx.fillStyle = particle.color;
  ctx.fillRect(x, y, 2, 2);
  ctx.fillRect(x + 1, y - 2, 1, 1);
  ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------------ */
/* Menus, story art and portraits                                     */
/* ------------------------------------------------------------------ */

function heroPortraitPose(ctx, hero, x, y, scale = 1) {
  const s = scale;
  const visual = hero.visual || HERO_VISUALS[hero.id] || HERO_VISUALS.malena;
  const body = hero.color || '#62e6c6';
  const dark = shade(body, -0.38);
  const outline = '#0d1320';
  // Backpack/tooling creates a second read behind the body silhouette.
  if (visual.backGear === 'tool-pack') {
    rect(ctx, x - 16 * s, y - 31 * s, 10 * s, 18 * s, outline); rect(ctx, x - 15 * s, y - 30 * s, 8 * s, 16 * s, '#8a5942');
    rect(ctx, x - 13 * s, y - 26 * s, 5 * s, 4 * s, visual.accent); rect(ctx, x - 14 * s, y - 17 * s, 6 * s, 2 * s, '#d7e8d2');
  } else if (visual.backGear === 'messenger-bag') {
    rect(ctx, x - 16 * s, y - 27 * s, 11 * s, 15 * s, outline); rect(ctx, x - 15 * s, y - 26 * s, 9 * s, 13 * s, '#9b7147');
    rect(ctx, x - 14 * s, y - 23 * s, 7 * s, 3 * s, visual.accent); rect(ctx, x - 13 * s, y - 17 * s, 6 * s, 3 * s, '#e8d4a9');
  } else {
    rect(ctx, x - 16 * s, y - 31 * s, 10 * s, 18 * s, outline); rect(ctx, x - 15 * s, y - 30 * s, 8 * s, 16 * s, '#7f4e3e');
    rect(ctx, x - 14 * s, y - 26 * s, 6 * s, 3 * s, '#e7c982'); rect(ctx, x - 14 * s, y - 18 * s, 6 * s, 3 * s, '#e7c982');
  }
  // Reinforced trousers, knees and heavy boots.
  rect(ctx, x - 7 * s, y - 12 * s, 7 * s, 13 * s, outline); rect(ctx, x - 6 * s, y - 11 * s, 5 * s, 11 * s, '#303b54');
  rect(ctx, x + 2 * s, y - 12 * s, 7 * s, 13 * s, outline); rect(ctx, x + 3 * s, y - 11 * s, 5 * s, 11 * s, '#303b54');
  rect(ctx, x - 8 * s, y - 3 * s, 9 * s, 4 * s, outline); rect(ctx, x + 1 * s, y - 3 * s, 9 * s, 4 * s, outline);
  rect(ctx, x - 7 * s, y - 3 * s, 6 * s, 2 * s, '#c8935c'); rect(ctx, x + 2 * s, y - 3 * s, 6 * s, 2 * s, '#c8935c');
  rect(ctx, x - 6 * s, y - 7 * s, 4 * s, 2 * s, visual.accent); rect(ctx, x + 3 * s, y - 7 * s, 4 * s, 2 * s, visual.accent);
  // Wider torso with character-specific jacket, poncho or rail-overall silhouette.
  const torsoWidth = visual.silhouette === 'sweeping-poncho' ? 23 : 21;
  rect(ctx, x - (torsoWidth / 2) * s, y - 28 * s, torsoWidth * s, 20 * s, outline);
  rect(ctx, x - 9 * s, y - 27 * s, 18 * s, 18 * s, body);
  rect(ctx, x - 8 * s, y - 26 * s, 4 * s, 16 * s, dark); rect(ctx, x - 3 * s, y - 24 * s, 7 * s, 3 * s, shade(body, 0.28));
  if (visual.silhouette === 'field-jacket') {
    rect(ctx, x - 12 * s, y - 28 * s, 9 * s, 5 * s, '#f5e5bb'); rect(ctx, x - 3 * s, y - 27 * s, 4 * s, 5 * s, '#c9e8d8');
    rect(ctx, x - 1 * s, y - 21 * s, 3 * s, 11 * s, '#234650'); rect(ctx, x + 5 * s, y - 16 * s, 4 * s, 5 * s, visual.accent);
    rect(ctx, x - 7 * s, y - 17 * s, 3 * s, 4 * s, '#eb8d5a');
  } else if (visual.silhouette === 'sweeping-poncho') {
    rect(ctx, x - 12 * s, y - 23 * s, 24 * s, 5 * s, '#f0d394'); rect(ctx, x - 12 * s, y - 16 * s, 24 * s, 3 * s, '#b48746');
    rect(ctx, x - 4 * s, y - 27 * s, 4 * s, 17 * s, '#d8b272'); rect(ctx, x + 6 * s, y - 19 * s, 6 * s, 7 * s, '#5d4b3a');
    rect(ctx, x + 7 * s, y - 18 * s, 4 * s, 4 * s, visual.accent);
  } else {
    rect(ctx, x - 7 * s, y - 27 * s, 4 * s, 17 * s, '#303b4e'); rect(ctx, x + 3 * s, y - 27 * s, 4 * s, 17 * s, '#303b4e');
    rect(ctx, x - 3 * s, y - 21 * s, 7 * s, 7 * s, '#39475a'); rect(ctx, x - 1 * s, y - 20 * s, 3 * s, 4 * s, visual.accent);
    rect(ctx, x - 10 * s, y - 11 * s, 5 * s, 3 * s, '#8e5944'); rect(ctx, x + 6 * s, y - 11 * s, 5 * s, 3 * s, '#8e5944');
  }
  // Face and hair.
  rect(ctx, x - 8 * s, y - 43 * s, 16 * s, 16 * s, outline); rect(ctx, x - 7 * s, y - 42 * s, 14 * s, 14 * s, visual.skin);
  rect(ctx, x + 1 * s, y - 36 * s, 3 * s, 3 * s, '#2a2531'); rect(ctx, x + 5 * s, y - 32 * s, 2 * s, 3 * s, shade(visual.skin, -0.15));
  rect(ctx, x - 7 * s, y - 41 * s, 4 * s, 7 * s, visual.hair);
  if (visual.headgear === 'goggles-bandana') {
    rect(ctx, x - 9 * s, y - 46 * s, 18 * s, 6 * s, visual.hair); rect(ctx, x - 10 * s, y - 42 * s, 20 * s, 3 * s, '#2b2226');
    rect(ctx, x - 4 * s, y - 41 * s, 12 * s, 4 * s, outline); rect(ctx, x - 3 * s, y - 40 * s, 4 * s, 2 * s, '#c8fff1'); rect(ctx, x + 3 * s, y - 40 * s, 4 * s, 2 * s, '#c8fff1');
    rect(ctx, x - 16 * s, y - 26 * s, 8 * s, 4 * s, '#eef8df');
  } else if (visual.headgear === 'woven-chullo') {
    rect(ctx, x - 10 * s, y - 47 * s, 20 * s, 7 * s, outline); rect(ctx, x - 9 * s, y - 46 * s, 18 * s, 5 * s, '#34516e');
    rect(ctx, x - 8 * s, y - 43 * s, 16 * s, 3 * s, visual.accent); rect(ctx, x + 5 * s, y - 41 * s, 10 * s, 4 * s, '#24405c');
    rect(ctx, x + 2 * s, y - 51 * s, 3 * s, 5 * s, '#f2c45e'); rect(ctx, x + 1 * s, y - 52 * s, 5 * s, 2 * s, '#f2c45e');
  } else {
    rect(ctx, x - 9 * s, y - 47 * s, 18 * s, 7 * s, '#4c3d57'); rect(ctx, x - 11 * s, y - 42 * s, 22 * s, 4 * s, '#322b41');
    rect(ctx, x + 2 * s, y - 39 * s, 6 * s, 3 * s, visual.accent); rect(ctx, x + 4 * s, y - 38 * s, 2 * s, 2 * s, '#302a3c');
  }
  // Visible arms and a compact weapon silhouette.
  rect(ctx, x + 8 * s, y - 25 * s, 11 * s, 6 * s, outline); rect(ctx, x + 9 * s, y - 24 * s, 9 * s, 4 * s, body);
  rect(ctx, x + 15 * s, y - 23 * s, 16 * s, 4 * s, '#18212d'); rect(ctx, x + 17 * s, y - 22 * s, 12 * s, 2 * s, visual.accent);
  rect(ctx, x - 12 * s, y - 24 * s, 5 * s, 5 * s, visual.skin);
  return y + 2 * s;
}

export function drawHeroPortrait(ctx, hero, time = 0) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const t = time / 1000;
  ctx.clearRect(0, 0, w, h);
  // rainy pixel sky + pedestal
  ctx.fillStyle = shade(hero.color, -0.78); ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 18; i++) ctx.fillStyle = i % 2 ? '#ffffff14' : '#00000022', ctx.fillRect((i * 17) % w, (i * 23) % h, 1, 1);
  ctx.fillStyle = shade(hero.color, -0.55); ctx.fillRect(0, h - 14, w, 14);
  ctx.fillStyle = shade(hero.color, -0.32); ctx.fillRect(0, h - 14, w, 2);
  // glow ring and hero
  ctx.globalAlpha = 0.18; circle(ctx, w / 2, h * 0.55, 23 + Math.sin(t * 2) * 2, hero.color); ctx.globalAlpha = 1;
  const scale = Math.max(1, h / 60);
  const baseY = h - 4 + Math.round(Math.sin(t * 2 + (hero.name.length)) * 1.5);
  heroPortraitPose(ctx, hero, Math.round(w / 2 - 4 * scale), baseY, scale);
  // tiny name-color barcode
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? hero.color : shade(hero.color, -0.3); ctx.fillRect(6 + i * 4, 6, 2, 4); }
}

export function drawTitleScene(ctx, time = 0) {
  const t = time / 1000;
  ctx.clearRect(0, 0, W, H);
  skyBands(ctx, ['#081021', '#111c3b', '#2a2c59', '#603a65', '#b75262', '#ec8c5b', '#f6c67a'], 128);
  for (let i = 0; i < 48; i++) rect(ctx, (i * 61) % W, 6 + (i * 31) % 64, 1, 1, i % 4 ? '#d6c69d' : '#f6e2a1');
  drawSun(ctx, 252, 47, 30, '#ffd785', '#b95161', time);
  // cracked sun coin motif
  ctx.strokeStyle = '#7f4f55'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(238, 20); ctx.lineTo(252, 38); ctx.lineTo(243, 51); ctx.lineTo(262, 67); ctx.stroke();
  pixelCloud(ctx, 152 - (t * 2.4 % 120), 25, 48, '#f2b394', '#7e4e65');
  pixelCloud(ctx, 278 - (t * 1.4 % 180), 31, 42, '#d89788', '#6b4a63');
  ridges(ctx, 0, 132, '#48556d', '#8992a2', 0.12, 1.1, 31);
  ridges(ctx, 0, 144, '#304f58', '#5d8179', 0.24, 2.6, 23);
  ridges(ctx, 0, 154, '#243f42', '#4d6d58', 0.38, 4.4, 16);
  // right-side city + factories + wires
  for (let i = 0; i < 4; i++) building(ctx, 186 + i * 34, 116 + (i % 2) * 8, 27, 39 - (i % 2) * 8, i % 2 ? '#39415a' : '#4a425c', '#1d2439', '#f2c66c', true, 3);
  for (let i = 0; i < 2; i++) { rect(ctx, 218 + i * 37, 96 - i * 5, 5, 30 + i * 5, '#3d3d50'); rect(ctx, 219 + i * 37, 91 - i * 5, 3, 5, '#63737b'); }
  for (let s = 0; s < 4; s++) rect(ctx, 222 + Math.sin(t + s) * 3, 79 - s * 7, 7 + s * 2, 5, '#96a09b');
  // pampa / foreground ridge
  rect(ctx, 0, 149, W, 31, '#1c2a35'); rect(ctx, 0, 154, W, 26, '#15212c'); rect(ctx, 0, 163, W, 17, '#101a25');
  // road stripe / rails leading to horizon
  for (let i = 0; i < 12; i++) { const x = 120 + i * 14; rect(ctx, x, 152 + i * 2, 4, 2, i % 2 ? '#e1c26e' : '#7ca39a'); }
  // heroes on the ridge
  const idle = Math.sin(t * 2.2) * 1;
  const fakePlayer = (x, color, id, facing = 1) => ({ x, y: 133 + idle, w: 12, h: 21, facing, onGround: true, crouching: false, dying: false, invulnerable: 0, shotFlash: 0, animTime: 0 });
  drawHeroSprite(ctx, { id: 'malena', color: '#62e6c6' }, fakePlayer(190, '#62e6c6', 'malena'), 0, time, { weaponId: 'spread' });
  drawHeroSprite(ctx, { id: 'ciro', color: '#ffd166' }, fakePlayer(218, '#ffd166', 'ciro'), 0, time, { weaponId: 'standard' });
  drawHeroSprite(ctx, { id: 'tana', color: '#ff7b72' }, fakePlayer(248, '#ff7b72', 'tana'), 0, time, { weaponId: 'rocket' });
  // duct-taped stabilizing machine at the right edge
  const mx = 282, my = 132 + Math.round(Math.sin(t * 2.5));
  rect(ctx, mx, my, 34, 25, '#0c1320'); rect(ctx, mx + 2, my + 2, 30, 21, '#e5c56f'); rect(ctx, mx + 5, my + 5, 24, 15, '#233449');
  rect(ctx, mx + 9, my + 8, 16, 9, '#61e3c5'); rect(ctx, mx + 13, my + 10, 8, 5, '#f2d17b'); rect(ctx, mx + 16, my + 11, 2, 2, '#223043'); rect(ctx, mx + 14, my + 2, 5, 3, '#ee6b61');
  ctx.strokeStyle = '#d9c38e'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(mx + 9, my + 6); ctx.lineTo(mx + 1, my - 4); ctx.moveTo(mx + 23, my + 7); ctx.lineTo(mx + 36, my - 1); ctx.moveTo(mx + 15, my + 20); ctx.lineTo(mx + 12, my + 27); ctx.stroke();
  // papers and sparks
  for (let i = 0; i < 10; i++) {
    const px = (i * 39 + t * (5 + i % 3) + Math.sin(t * 2 + i) * 6) % W;
    const py = 80 + (i * 17) % 45 + Math.sin(t * 3 + i) * 4;
    rect(ctx, px, py, 5, 3, i % 2 ? '#e7d6a2' : '#f3e7bf'); rect(ctx, px + 1, py + 1, 2, 1, '#9b8567');
  }
  for (let i = 0; i < 9; i++) {
    const x = (i * 41 + t * 8) % W; const y = 12 + (i * 29) % 55;
    rect(ctx, x, y, 2, 2, i % 3 ? '#f6d170' : '#71e5c8');
  }
  // subtle dark vignette left side for menu legibility
  const grad = ctx.createLinearGradient(0, 0, W * 0.62, 0);
  grad.addColorStop(0, 'rgba(5, 8, 18, 0.9)'); grad.addColorStop(0.7, 'rgba(5, 8, 18, 0.36)'); grad.addColorStop(1, 'rgba(5, 8, 18, 0)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
}

export function drawStoryArtwork(ctx, chapter = 0, time = 0) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const t = time / 1000;
  const palettes = [
    ['#111b3a', '#3c2b58', '#7b4866', '#c56b61', '#f1b873', '#59dfc5'],
    ['#102331', '#1d3c46', '#376267', '#8c7b5d', '#e5b76c', '#f5d67c'],
    ['#18243a', '#2d4460', '#4b7080', '#b08b68', '#e8c98e', '#ffd166'],
    ['#1e162f', '#44253f', '#8d4145', '#d27046', '#f1b560', '#f0d281'],
  ];
  const p = palettes[chapter % palettes.length];
  ctx.clearRect(0, 0, w, h);
  const bands = Math.ceil(h / 6);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = p[i % p.length]; ctx.fillRect(0, i * bands, w, bands + 1); }
  for (let i = 0; i < 30; i++) { ctx.fillStyle = i % 3 ? '#ffffff18' : p[5]; ctx.fillRect((i * 43) % w, (i * 19) % (h * 0.6), 1, 1); }
  circle(ctx, w * 0.76, h * 0.4, 19 + Math.sin(t) * 1.5, p[5]);
  circle(ctx, w * 0.76, h * 0.4, 12, p[4]);
  // jagged crack/road
  ctx.strokeStyle = p[5]; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(w * 0.7, h * 0.8); ctx.lineTo(w * 0.8, h * 0.5); ctx.lineTo(w * 0.74, h * 0.25); ctx.stroke();
  // silhouettes / figures by chapter
  const baseY = h - 13;
  rect(ctx, 0, baseY, w, 15, p[0]);
  if (chapter === 0) {
    for (let i = 0; i < 7; i++) { const x = 34 + i * 38; rect(ctx, x, baseY - 24 - (i % 3) * 9, 18, 30 + (i % 3) * 9, p[1]); rect(ctx, x + 4, baseY - 28 - (i % 3) * 9, 8, 5, p[2]); }
    ctx.strokeStyle = '#f3cf78'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, h * 0.45); ctx.lineTo(w * 0.22, h * 0.35); ctx.lineTo(w * 0.36, h * 0.55); ctx.lineTo(w * 0.5, h * 0.36); ctx.lineTo(w * 0.64, h * 0.52); ctx.stroke();
  } else if (chapter === 1) {
    for (let i = 0; i < 10; i++) { const x = i * 35 + 7; rect(ctx, x, baseY - 20 - (i % 2) * 8, 19, 24 + (i % 2) * 8, p[1]); rect(ctx, x + 4, baseY - 17, 3, 3, p[4]); rect(ctx, x + 11, baseY - 14, 3, 3, p[4]); }
    for (let i = 0; i < 4; i++) rect(ctx, 32 + i * 78, baseY - 38, 34, 4, p[2]);
  } else if (chapter === 2) {
    heroPortraitPose(ctx, { id: 'malena', color: '#62e6c6' }, w * 0.25, baseY, 1);
    heroPortraitPose(ctx, { id: 'ciro', color: '#ffd166' }, w * 0.5, baseY, 1);
    heroPortraitPose(ctx, { id: 'tana', color: '#ff7b72' }, w * 0.75, baseY, 1);
  } else {
    rect(ctx, w * 0.5 - 36, baseY - 34, 72, 36, p[0]); rect(ctx, w * 0.5 - 32, baseY - 30, 64, 28, p[4]); rect(ctx, w * 0.5 - 8, baseY - 26, 16, 14, p[5]);
    rect(ctx, w * 0.5 - 3, baseY - 23, 6, 8, p[0]); rect(ctx, w * 0.5 - 4, baseY + 2, 8, 7, p[0]);
    ctx.strokeStyle = p[5]; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(w * 0.5 - 30, baseY - 28); ctx.lineTo(w * 0.5 - 50, baseY - 44); ctx.moveTo(w * 0.5 + 30, baseY - 28); ctx.lineTo(w * 0.5 + 48, baseY - 47); ctx.stroke();
    for (let i = 0; i < 9; i++) rect(ctx, (i * 47 + t * 7) % w, 12 + (i * 21) % (h - 30), 2, 2, i % 2 ? p[4] : p[5]);
  }
  // left gradient for text legibility when overlay crunched
  const g = ctx.createLinearGradient(0, 0, w * 0.65, 0);
  g.addColorStop(0, 'rgba(5,8,18,0.72)'); g.addColorStop(1, 'rgba(5,8,18,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

export function drawEraPreview(ctx, level, camera = 0, time = 0) {
  drawWorldBackdrop(ctx, level, camera, time);
  drawGround(ctx, level, camera, time, 1320);
}
