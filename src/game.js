import { POWERUPS, WEAPONS, buildShots, getWeapon } from './combat.js';
import { activatePowerup, CHECKPOINTS, newlyReachedCheckpoints, resolvePlayerHit } from './mechanics.js';

const WIDTH = 320;
const HEIGHT = 180;
const FLOOR = 155;
const WORLD_WIDTH = 1360;
const PLATFORMS = [
  { x: 215, y: 132, w: 46 },
  { x: 456, y: 119, w: 54 },
  { x: 697, y: 137, w: 48 },
  { x: 1030, y: 125, w: 50 },
];

export class Game {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;
    this.keys = new Set();
    this.running = false;
    this.paused = false;
    this.frame = 0;
    this.lastTime = 0;
    this.elapsed = 0;
    this.onKeyDown = (event) => this.keys.add(event.code);
    this.onKeyUp = (event) => this.keys.delete(event.code);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.reset();
  }

  reset(hero = { id: 'malena', color: '#62e6c6', speed: 1, jump: 1 }) {
    this.hero = hero;
    this.player = { x: 28, y: FLOOR - 21, w: 12, h: 21, vy: 0, facing: 1, onGround: true, crouching: false, invulnerable: 0, shotFlash: 0, animTime: 0, dying: false };
    this.camera = 0;
    this.score = 0;
    this.lives = 3;
    this.deathTimer = 0;
    this.shotCooldown = 0;
    this.elapsed = 0;
    this.weaponIndex = 0;
    this.powerups = { speed: 0, shield: 0 };
    this.checkpointIndex = -1;
    this.checkpointX = 28;
    this.bullets = [];
    this.particles = [];
    this.pickups = [
      { x: 170, type: 'weapon', id: 'spread', taken: false },
      { x: 385, type: 'powerup', id: 'speed', taken: false },
      { x: 525, type: 'weapon', id: 'laser', taken: false },
      { x: 690, type: 'powerup', id: 'shield', taken: false },
      { x: 830, type: 'weapon', id: 'flame', taken: false },
      { x: 1000, type: 'powerup', id: 'life', taken: false },
      { x: 1120, type: 'weapon', id: 'rocket', taken: false },
    ];
    this.enemies = [
      { id: 'scout-1', x: 300, y: FLOOR - 16, w: 13, h: 16, hp: 2, alive: true, phase: 0 },
      { id: 'scout-2', x: 575, y: FLOOR - 16, w: 13, h: 16, hp: 2, alive: true, phase: 1 },
      { id: 'scout-3', x: 850, y: FLOOR - 16, w: 13, h: 16, hp: 2, alive: true, phase: 2 },
    ];
  }

  start(hero) {
    this.stop();
    this.reset(hero);
    this.running = true;
    this.paused = false;
    this.lastTime = 0;
    this.callbacks.onLives?.(this.lives);
    this.publishWeapon();
    this.frame = requestAnimationFrame((time) => this.loop(time));
  }

  stop() {
    this.running = false;
    if (this.frame) cancelAnimationFrame(this.frame);
  }

  setPaused(value) {
    this.paused = value;
    this.keys.clear();
  }

  destroy() {
    this.stop();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }

  loop(time) {
    if (!this.running) return;
    const dt = Math.min((time - (this.lastTime || time)) / 1000, 1 / 30);
    this.lastTime = time;
    if (!this.paused) this.update(dt);
    this.draw(time);
    this.frame = requestAnimationFrame((next) => this.loop(next));
  }

  update(dt) {
    this.elapsed += dt;
    if (this.deathTimer > 0) {
      this.deathTimer -= dt;
      this.player.vy += 220 * dt;
      this.player.y += this.player.vy * dt;
      if (this.deathTimer <= 0) {
        this.stop();
        this.callbacks.onGameOver?.();
      }
      return;
    }

    const p = this.player;
    const left = this.keys.has('ArrowLeft') || this.keys.has('KeyA');
    const right = this.keys.has('ArrowRight') || this.keys.has('KeyD');
    const down = this.keys.has('ArrowDown') || this.keys.has('KeyS');
    const up = this.keys.has('ArrowUp') || this.keys.has('KeyW');
    const jump = up || this.keys.has('Space');
    const fire = this.keys.has('KeyX') || this.keys.has('KeyJ');
    const horizontalAim = left || right;
    const direction = {
      x: horizontalAim ? (right ? 1 : -1) : (up || down ? 0 : p.facing),
      y: up ? -1 : down ? 1 : 0,
    };
    const speedMultiplier = this.powerups.speed > 0 ? 1.38 : 1;
    const speed = 76 * (this.hero.speed || 1) * speedMultiplier;

    for (let i = 0; i < WEAPONS.length; i++) {
      if (this.keys.has(`Digit${i + 1}`) && this.weaponIndex !== i) {
        this.weaponIndex = i;
        this.publishWeapon();
      }
    }

    if (left) p.facing = -1;
    if (right) p.facing = 1;
    p.crouching = down && p.onGround;
    p.h = p.crouching ? 13 : 21;
    if (left) p.x -= speed * dt;
    if (right) p.x += speed * dt;
    p.x = Math.max(8, Math.min(WORLD_WIDTH - 18, p.x));
    if (left || right) p.animTime += dt * (this.hero.speed || 1) * 13;

    if (jump && p.onGround && !p.crouching) {
      p.vy = -164 * (this.hero.jump || 1);
      p.onGround = false;
      this.emit('jump');
    }
    p.vy += 430 * dt;
    p.y += p.vy * dt;
    const previousBottom = p.y + p.h - p.vy * dt;
    p.onGround = false;
    if (p.y + p.h >= FLOOR) {
      p.y = FLOOR - p.h;
      p.vy = 0;
      p.onGround = true;
    }
    for (const platform of PLATFORMS) {
      if (p.x + p.w > platform.x && p.x < platform.x + platform.w && previousBottom <= platform.y && p.y + p.h >= platform.y && p.vy >= 0) {
        p.y = platform.y - p.h;
        p.vy = 0;
        p.onGround = true;
      }
    }

    if (this.shotCooldown > 0) this.shotCooldown -= dt;
    if (p.shotFlash > 0) p.shotFlash -= dt;
    if (fire && this.shotCooldown <= 0) this.shoot(direction);
    this.updateBullets(dt);
    this.updatePickups();
    this.updateEnemies(dt);
    this.updateTimers(dt);
    this.updateCheckpoints();
    this.particles = this.particles.filter((particle) => (particle.life -= dt) > 0);
    for (const particle of this.particles) { particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.vy += 80 * dt; }

    this.camera = Math.max(0, Math.min(WORLD_WIDTH - WIDTH, p.x - 104));
    if (p.x >= WORLD_WIDTH - 52 && this.enemies.every((enemy) => !enemy.alive)) {
      this.stop();
      this.callbacks.onVictory?.(this.score);
    }
  }

  shoot(direction) {
    const weapon = WEAPONS[this.weaponIndex];
    const shots = buildShots(weapon.id, direction);
    for (const shot of shots) {
      this.bullets.push({
        x: this.player.x + this.player.w / 2,
        y: this.player.y + Math.min(this.player.h - 3, 10),
        ...shot,
        life: shot.lifetime,
        hits: [],
      });
    }
    this.shotCooldown = weapon.cooldown;
    this.player.shotFlash = 0.12;
    this.emit('shot');
  }

  updateBullets(dt) {
    for (const bullet of this.bullets) {
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;
      bullet.life -= dt;
      for (const enemy of this.enemies) {
        if (!enemy.alive || bullet.hits.includes(enemy.id)) continue;
        const overlaps = bullet.x >= enemy.x - 2 && bullet.x <= enemy.x + enemy.w + 2 && bullet.y >= enemy.y && bullet.y <= enemy.y + enemy.h;
        if (!overlaps) continue;
        this.hitEnemy(enemy, bullet.damage);
        bullet.hits.push(enemy.id);
        if (bullet.explosionRadius > 0) {
          for (const nearby of this.enemies) {
            if (!nearby.alive || nearby.id === enemy.id) continue;
            const distance = Math.hypot((nearby.x + nearby.w / 2) - bullet.x, (nearby.y + nearby.h / 2) - bullet.y);
            if (distance <= bullet.explosionRadius) this.hitEnemy(nearby, Math.max(1, bullet.damage - 1));
          }
          this.burst(bullet.x, bullet.y, '#ffb452');
          bullet.life = 0;
        } else if (!bullet.piercing) {
          bullet.life = 0;
        }
      }
    }
    this.bullets = this.bullets.filter((bullet) => bullet.life > 0 && bullet.x > -12 && bullet.x < WORLD_WIDTH + 12 && bullet.y > -12 && bullet.y < HEIGHT + 12);
  }

  hitEnemy(enemy, damage) {
    enemy.hp -= damage;
    if (enemy.hp <= 0) {
      enemy.alive = false;
      this.score += 100;
      this.callbacks.onScore?.(this.score);
      this.emit('hit');
      this.burst(enemy.x + enemy.w / 2, enemy.y + 5, '#ffd166');
    } else {
      this.burst(enemy.x + enemy.w / 2, enemy.y + 5, '#ff9d42');
    }
  }

  updateEnemies(dt) {
    const p = this.player;
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      enemy.phase += dt;
      enemy.x += Math.sin(enemy.phase * 2.2) * 7 * dt;
      const sameLane = Math.abs((p.y + p.h) - FLOOR) < 2;
      if (Math.abs((p.x + p.w / 2) - (enemy.x + enemy.w / 2)) < 11 && sameLane && p.invulnerable <= 0) this.damagePlayer();
    }
  }

  damagePlayer() {
    const p = this.player;
    const hit = resolvePlayerHit({ lives: this.lives, shield: this.powerups.shield });
    this.lives = hit.lives;
    this.powerups.shield = hit.shield;
    if (hit.absorbed) {
      p.invulnerable = 0.65;
      this.callbacks.onPowerUp?.('El escudo absorbió el golpe');
      this.emit('hurt');
      return;
    }
    p.invulnerable = 1.45;
    p.x = this.checkpointX;
    p.y = FLOOR - p.h;
    p.vy = -55;
    this.callbacks.onLives?.(this.lives);
    this.emit('hurt');
    if (this.lives <= 0) {
      p.dying = true;
      p.vy = -82;
      this.deathTimer = 0.72;
    }
  }

  updatePickups() {
    const p = this.player;
    for (const pickup of this.pickups) {
      if (pickup.taken || Math.abs((p.x + p.w / 2) - pickup.x) > 10 || Math.abs((p.y + p.h / 2) - (FLOOR - 9)) > 22) continue;
      pickup.taken = true;
      if (pickup.type === 'weapon') {
        this.weaponIndex = Math.max(0, WEAPONS.findIndex((weapon) => weapon.id === pickup.id));
        this.publishWeapon();
        this.callbacks.onPowerUp?.(`${getWeapon(pickup.id).name} equipada`);
      } else {
        const effects = activatePowerup({ lives: this.lives, ...this.powerups }, pickup.id);
        this.lives = effects.lives;
        this.powerups.speed = effects.speed;
        this.powerups.shield = effects.shield;
        if (pickup.id === 'life') this.callbacks.onLives?.(this.lives);
        const messages = { speed: 'Velocidad +', shield: 'Protección activa', life: 'Vida adicional' };
        this.callbacks.onPowerUp?.(messages[pickup.id] || 'Potenciador');
      }
      this.burst(pickup.x, FLOOR - 11, pickup.type === 'weapon' ? '#7de5ff' : POWERUPS.find((item) => item.id === pickup.id)?.color || '#ff7b72');
    }
  }

  updateTimers(dt) {
    if (this.player.invulnerable > 0) this.player.invulnerable = Math.max(0, this.player.invulnerable - dt);
    if (this.powerups.speed > 0) this.powerups.speed = Math.max(0, this.powerups.speed - dt);
    if (this.powerups.shield > 0) this.powerups.shield = Math.max(0, this.powerups.shield - dt);
  }

  updateCheckpoints() {
    for (const index of newlyReachedCheckpoints(this.player.x, this.checkpointIndex)) {
      this.checkpointIndex = index;
      this.checkpointX = CHECKPOINTS[index];
      this.callbacks.onCheckpoint?.(index + 1);
    }
  }

  publishWeapon() {
    this.callbacks.onWeapon?.(WEAPONS[this.weaponIndex], this.weaponIndex);
  }

  emit(type) { this.callbacks.onSound?.(type); }

  burst(x, y, color) {
    for (let i = 0; i < 7; i++) this.particles.push({ x, y, vx: (Math.random() - 0.5) * 70, vy: (Math.random() - 0.7) * 70, life: 0.28 + Math.random() * 0.2, color });
  }

  draw(time = 0) {
    const c = this.ctx;
    const cam = this.camera;
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, WIDTH, HEIGHT);
    c.fillStyle = '#86c6bd'; c.fillRect(0, 0, WIDTH, HEIGHT);
    c.fillStyle = '#e5c57d'; c.fillRect(0, 0, WIDTH, 63);
    c.fillStyle = '#659b83';
    for (let x = -50 - (cam * 0.15 % 80); x < WIDTH + 80; x += 80) {
      c.fillRect(x, 54, 18, 54); c.fillRect(x + 7, 42, 15, 20); c.fillRect(x - 6, 62, 12, 16);
      c.fillStyle = '#447c6c'; c.fillRect(x + 2, 77, 5, 28); c.fillStyle = '#659b83';
    }
    c.fillStyle = '#a4b77a'; c.fillRect(0, 105, WIDTH, 15);
    c.fillStyle = '#426b55'; c.fillRect(0, FLOOR, WIDTH, HEIGHT - FLOOR);
    for (let x = -((cam * 0.6) % 18); x < WIDTH; x += 18) {
      c.fillStyle = x % 36 === 0 ? '#6d9155' : '#557c4e'; c.fillRect(x, FLOOR - 2, 9, 3);
      c.fillStyle = '#b49158'; c.fillRect(x + 5, FLOOR + 7, 3, 2);
    }
    for (const platform of PLATFORMS) {
      const x = Math.round(platform.x - cam);
      if (x + platform.w < 0 || x > WIDTH) continue;
      c.fillStyle = '#b27d45'; c.fillRect(x, platform.y, platform.w, 5);
      c.fillStyle = '#d9b469'; c.fillRect(x, platform.y, platform.w, 2);
      c.fillStyle = '#654a38'; c.fillRect(x + 5, platform.y + 5, 3, FLOOR - platform.y - 5);
    }
    for (const checkpoint of CHECKPOINTS) this.drawCheckpoint(checkpoint, cam);
    for (const pickup of this.pickups) if (!pickup.taken) this.drawPickup(pickup, cam);
    const signX = 1200 - cam;
    if (signX > -40 && signX < WIDTH + 20) {
      c.fillStyle = '#634932'; c.fillRect(signX, FLOOR - 32, 4, 32);
      c.fillStyle = '#f2d48a'; c.fillRect(signX - 18, FLOOR - 44, 42, 15);
      c.fillStyle = '#613d32'; c.font = '6px monospace'; c.fillText('ESTABILIDAD →', signX - 16, FLOOR - 34);
    }
    for (const enemy of this.enemies) if (enemy.alive) this.drawEnemy(enemy, cam, time);
    for (const bullet of this.bullets) this.drawBullet(bullet, cam);
    for (const particle of this.particles) {
      c.globalAlpha = Math.max(0, particle.life * 2);
      c.fillStyle = particle.color; c.fillRect(Math.round(particle.x - cam), Math.round(particle.y), 2, 2);
    }
    c.globalAlpha = 1;
    this.drawPlayer(c, time);
    if (this.paused) {
      c.fillStyle = '#07121c88'; c.fillRect(0, 0, WIDTH, HEIGHT);
    }
  }

  drawCheckpoint(x, cam) {
    const c = this.ctx, sx = Math.round(x - cam);
    if (sx < -10 || sx > WIDTH + 10) return;
    c.fillStyle = '#5c4633'; c.fillRect(sx, FLOOR - 28, 2, 28);
    c.fillStyle = this.checkpointX >= x ? '#62e6c6' : '#81918a';
    c.fillRect(sx + 2, FLOOR - 27, 11, 6);
    c.fillStyle = '#f4e4b7'; c.fillRect(sx + 2, FLOOR - 27, 4, 2);
  }

  drawPickup(pickup, cam) {
    const c = this.ctx, x = Math.round(pickup.x - cam), y = FLOOR - 11;
    if (x < -12 || x > WIDTH + 12) return;
    const color = pickup.type === 'weapon' ? '#7de5ff' : POWERUPS.find((item) => item.id === pickup.id)?.color || '#ff7b72';
    c.fillStyle = '#10212b'; c.fillRect(x - 6, y - 6, 13, 13);
    c.fillStyle = color; c.fillRect(x - 4, y - 4, 9, 9);
    c.fillStyle = '#10212b';
    const symbol = pickup.type === 'weapon' ? 'W' : pickup.id === 'speed' ? '»' : pickup.id === 'shield' ? '◈' : '+';
    c.font = '7px monospace'; c.fillText(symbol, x - 2, y + 2);
  }

  drawBullet(bullet, cam) {
    const c = this.ctx, x = Math.round(bullet.x - cam), y = Math.round(bullet.y);
    c.fillStyle = bullet.color;
    if (bullet.kind === 'laser') c.fillRect(x - 3, y - 1, 8, 3);
    else if (bullet.kind === 'rocket') { c.fillRect(x - 3, y - 2, 7, 4); c.fillStyle = '#fff2a1'; c.fillRect(x - (bullet.vx > 0 ? 5 : -5), y - 1, 2, 2); }
    else if (bullet.kind === 'flame') c.fillRect(x - 2, y - 2, 5, 4);
    else c.fillRect(x - 2, y - 1, 5, 2);
  }

  drawEnemy(enemy, cam, time) {
    const c = this.ctx, x = Math.round(enemy.x - cam), y = Math.round(enemy.y);
    if (x < -20 || x > WIDTH + 20) return;
    const wobble = Math.sin(time / 130 + enemy.phase) > 0 ? 1 : 0;
    c.fillStyle = '#26323b'; c.fillRect(x + 2, y + 3 + wobble, 9, 13);
    c.fillStyle = '#cf6758'; c.fillRect(x + 1, y + 1, 11, 6);
    c.fillStyle = '#f1d39a'; c.fillRect(x + 3, y + 3, 7, 3);
    c.fillStyle = '#273c45'; c.fillRect(x, y + 9, 13, 3);
    c.fillStyle = '#d8e6d7'; c.fillRect(x + (Math.sin(time / 220 + enemy.phase) > 0 ? 8 : 3), y + 4, 2, 1);
    c.fillStyle = '#222d32'; c.fillRect(x + 2, y + 15, 3, 2); c.fillRect(x + 9, y + 15, 3, 2);
  }

  drawPlayer(c, time) {
    const p = this.player, x = Math.round(p.x - this.camera), y = Math.round(p.y);
    if (!p.dying && p.invulnerable > 0 && Math.floor(time / 75) % 2 === 0) return;
    const coat = this.hero.color || '#62e6c6';
    const skin = '#e7b888';
    const run = Math.sin(p.animTime) > 0 ? 1 : -1;
    const jumpPose = !p.onGround;
    const legA = p.crouching ? 0 : jumpPose ? -2 : run * 2;
    const legB = p.crouching ? 0 : jumpPose ? 2 : -run * 2;
    const tilt = p.dying ? Math.max(0, 0.7 - this.deathTimer) * 1.5 : 0;
    c.save();
    c.translate(x + p.w / 2, y + p.h / 2);
    if (tilt) c.rotate(tilt);
    c.translate(-(x + p.w / 2), -(y + p.h / 2));
    c.fillStyle = '#272e3b';
    c.fillRect(x + 2 + legA, y + p.h - 5, 4, 5); c.fillRect(x + 7 + legB, y + p.h - 5, 4, 5);
    c.fillStyle = coat; c.fillRect(x + 2, y + 7, 9, Math.max(5, p.h - 12));
    c.fillStyle = skin; c.fillRect(x + (p.facing > 0 ? 7 : 1), y + 2, 7, 7);
    c.fillStyle = this.hero.hairColor || '#3a2a27'; c.fillRect(x + (p.facing > 0 ? 7 : 1), y + 1, 7, 3);
    c.fillStyle = '#f6e1bb'; c.fillRect(x + (p.facing > 0 ? 11 : 2), y + 4, 1, 1);
    if (this.hero.id === 'ciro') { c.fillStyle = '#354b66'; c.fillRect(x + 2, y, 10, 3); c.fillStyle = '#ffd166'; c.fillRect(x + 9, y - 2, 3, 3); }
    if (this.hero.id === 'tana') { c.fillStyle = '#514047'; c.fillRect(x + 1, y, 11, 3); c.fillStyle = '#ffd166'; c.fillRect(x + 8, y + 1, 3, 2); }
    if (this.hero.id === 'malena') { c.fillStyle = '#523629'; c.fillRect(x + 1, y + 2, 2, 5); c.fillStyle = '#d8fff2'; c.fillRect(x + 8, y + 4, 4, 2); }
    const aimUp = this.keys.has('ArrowUp') || this.keys.has('KeyW');
    const aimDown = this.keys.has('ArrowDown') || this.keys.has('KeyS');
    c.fillStyle = '#454b55';
    if (aimUp) c.fillRect(x + 5, y - 5, 3, 8);
    else if (aimDown) c.fillRect(x + 5, y + 9, 3, 8);
    else if (p.facing > 0) c.fillRect(x + 10, y + 9, 9, 3);
    else c.fillRect(x - 7, y + 9, 9, 3);
    c.fillStyle = WEAPONS[this.weaponIndex].color;
    if (p.shotFlash > 0) c.fillRect(x + (p.facing > 0 ? 18 : -10), y + 9, 4, 3);
    if (p.crouching) { c.fillStyle = coat; c.fillRect(x, y + 10, 12, 4); }
    if (this.powerups.shield > 0) { c.strokeStyle = '#62e6c699'; c.lineWidth = 1; c.strokeRect(x - 2, y - 2, 16, p.h + 4); }
    c.restore();
  }
}
