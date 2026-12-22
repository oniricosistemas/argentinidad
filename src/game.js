const WIDTH = 320;
const HEIGHT = 180;
const FLOOR = 155;
const WORLD_WIDTH = 1360;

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
    this.onKeyDown = (event) => this.keys.add(event.code);
    this.onKeyUp = (event) => this.keys.delete(event.code);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.reset();
  }

  reset(hero = { color: '#62e6c6', speed: 1, jump: 1 }) {
    this.hero = hero;
    this.player = { x: 28, y: FLOOR - 21, w: 12, h: 21, vy: 0, facing: 1, onGround: true, crouching: false, invulnerable: 0 };
    this.camera = 0;
    this.score = 0;
    this.lives = 3;
    this.shotCooldown = 0;
    this.bullets = [];
    this.particles = [];
    this.enemies = [
      { x: 300, y: FLOOR - 16, w: 13, h: 16, hp: 1, alive: true, phase: 0 },
      { x: 575, y: FLOOR - 16, w: 13, h: 16, hp: 1, alive: true, phase: 1 },
      { x: 850, y: FLOOR - 16, w: 13, h: 16, hp: 1, alive: true, phase: 2 },
    ];
  }

  start(hero) {
    this.stop();
    this.reset(hero);
    this.running = true;
    this.paused = false;
    this.lastTime = 0;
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
    const p = this.player;
    const left = this.keys.has('ArrowLeft') || this.keys.has('KeyA');
    const right = this.keys.has('ArrowRight') || this.keys.has('KeyD');
    const crouch = this.keys.has('ArrowDown') || this.keys.has('KeyS');
    const jump = this.keys.has('ArrowUp') || this.keys.has('KeyW') || this.keys.has('Space');
    const fire = this.keys.has('KeyX') || this.keys.has('KeyJ');
    const speed = 76 * (this.hero.speed || 1);

    p.crouching = crouch && p.onGround;
    p.h = p.crouching ? 13 : 21;
    if (left) { p.x -= speed * dt; p.facing = -1; }
    if (right) { p.x += speed * dt; p.facing = 1; }
    p.x = Math.max(8, Math.min(WORLD_WIDTH - 18, p.x));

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
    for (const platform of [{ x: 215, y: 132, w: 46 }, { x: 456, y: 119, w: 54 }, { x: 697, y: 137, w: 48 }, { x: 1030, y: 125, w: 50 }]) {
      if (p.x + p.w > platform.x && p.x < platform.x + platform.w && previousBottom <= platform.y && p.y + p.h >= platform.y && p.vy >= 0) {
        p.y = platform.y - p.h;
        p.vy = 0;
        p.onGround = true;
      }
    }

    if (this.shotCooldown > 0) this.shotCooldown -= dt;
    if (fire && this.shotCooldown <= 0) {
      this.bullets.push({ x: p.x + (p.facing > 0 ? p.w : 0), y: p.y + 9, vx: p.facing * 185 });
      this.shotCooldown = 0.28;
      this.emit('shot');
    }
    for (const bullet of this.bullets) bullet.x += bullet.vx * dt;
    this.bullets = this.bullets.filter((bullet) => bullet.x > 0 && bullet.x < WORLD_WIDTH);

    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      enemy.phase += dt;
      enemy.x += Math.sin(enemy.phase * 2.2) * 7 * dt;
      for (const bullet of this.bullets) {
        if (bullet.x >= enemy.x && bullet.x <= enemy.x + enemy.w && bullet.y >= enemy.y && bullet.y <= enemy.y + enemy.h) {
          enemy.hp -= 1;
          bullet.x = WORLD_WIDTH + 1;
          if (enemy.hp <= 0) {
            enemy.alive = false;
            this.score += 100;
            this.callbacks.onScore?.(this.score);
            this.emit('hit');
            this.burst(enemy.x + enemy.w / 2, enemy.y + 5, '#ffd166');
          }
        }
      }
      const sameLane = Math.abs((p.y + p.h) - FLOOR) < 2;
      if (Math.abs((p.x + p.w / 2) - (enemy.x + enemy.w / 2)) < 11 && sameLane && p.invulnerable <= 0) {
        this.lives -= 1;
        p.invulnerable = 1.25;
        this.callbacks.onLives?.(this.lives);
        this.emit('hurt');
        if (this.lives <= 0) {
          this.stop();
          this.callbacks.onGameOver?.();
        }
      }
    }
    this.bullets = this.bullets.filter((bullet) => bullet.x <= WORLD_WIDTH);
    if (p.invulnerable > 0) p.invulnerable -= dt;
    this.particles = this.particles.filter((particle) => (particle.life -= dt) > 0);
    for (const particle of this.particles) { particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.vy += 80 * dt; }

    this.camera = Math.max(0, Math.min(WORLD_WIDTH - WIDTH, p.x - 104));
    if (p.x >= WORLD_WIDTH - 52 && this.enemies.every((enemy) => !enemy.alive)) {
      this.stop();
      this.callbacks.onVictory?.(this.score);
    }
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
    // Distant hills and a hand-built river of grass establish the first era.
    c.fillStyle = '#a4b77a'; c.fillRect(0, 105, WIDTH, 15);
    c.fillStyle = '#426b55'; c.fillRect(0, FLOOR, WIDTH, HEIGHT - FLOOR);
    for (let x = -((cam * 0.6) % 18); x < WIDTH; x += 18) {
      c.fillStyle = x % 36 === 0 ? '#6d9155' : '#557c4e'; c.fillRect(x, FLOOR - 2, 9, 3);
      c.fillStyle = '#b49158'; c.fillRect(x + 5, FLOOR + 7, 3, 2);
    }
    for (const platform of [{ x: 215, y: 132, w: 46 }, { x: 456, y: 119, w: 54 }, { x: 697, y: 137, w: 48 }, { x: 1030, y: 125, w: 50 }]) {
      const x = Math.round(platform.x - cam);
      if (x + platform.w < 0 || x > WIDTH) continue;
      c.fillStyle = '#b27d45'; c.fillRect(x, platform.y, platform.w, 5);
      c.fillStyle = '#d9b469'; c.fillRect(x, platform.y, platform.w, 2);
      c.fillStyle = '#654a38'; c.fillRect(x + 5, platform.y + 5, 3, FLOOR - platform.y - 5);
    }
    // The broken sign is the first hint that the world needs fixing.
    const signX = 1200 - cam;
    if (signX > -40 && signX < WIDTH + 20) {
      c.fillStyle = '#634932'; c.fillRect(signX, FLOOR - 32, 4, 32);
      c.fillStyle = '#f2d48a'; c.fillRect(signX - 18, FLOOR - 44, 42, 15);
      c.fillStyle = '#613d32'; c.font = '6px monospace'; c.fillText('ESTABILIDAD →', signX - 16, FLOOR - 34);
    }
    for (const enemy of this.enemies) if (enemy.alive) this.drawEnemy(enemy, cam, time);
    for (const bullet of this.bullets) {
      c.fillStyle = '#fff2a1'; c.fillRect(Math.round(bullet.x - cam), Math.round(bullet.y), 5, 2);
      c.fillStyle = '#ff9d42'; c.fillRect(Math.round(bullet.x - cam + 1), Math.round(bullet.y + 1), 3, 1);
    }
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

  drawEnemy(enemy, cam, time) {
    const c = this.ctx, x = Math.round(enemy.x - cam), y = Math.round(enemy.y);
    if (x < -20 || x > WIDTH + 20) return;
    c.fillStyle = '#26323b'; c.fillRect(x + 2, y + 3, 9, 13);
    c.fillStyle = '#cf6758'; c.fillRect(x + 1, y + 1, 11, 6);
    c.fillStyle = '#f1d39a'; c.fillRect(x + 3, y + 3, 7, 3);
    c.fillStyle = '#273c45'; c.fillRect(x, y + 9, 13, 3);
    c.fillStyle = '#d8e6d7'; c.fillRect(x + (Math.sin(time / 220 + enemy.phase) > 0 ? 8 : 3), y + 4, 2, 1);
    c.fillStyle = '#222d32'; c.fillRect(x + 2, y + 15, 3, 2); c.fillRect(x + 9, y + 15, 3, 2);
  }

  drawPlayer(c, time) {
    const p = this.player, x = Math.round(p.x - this.camera), y = Math.round(p.y);
    if (p.invulnerable > 0 && Math.floor(time / 75) % 2 === 0) return;
    const skin = '#e7b888', coat = this.hero.color || '#62e6c6';
    c.fillStyle = '#272e3b'; c.fillRect(x + 2, y + p.h - 5, 4, 5); c.fillRect(x + 7, y + p.h - 5, 4, 5);
    c.fillStyle = coat; c.fillRect(x + 2, y + 7, 9, Math.max(5, p.h - 12));
    c.fillStyle = skin; c.fillRect(x + (p.facing > 0 ? 7 : 1), y + 2, 7, 7);
    c.fillStyle = '#3a2a27'; c.fillRect(x + (p.facing > 0 ? 7 : 1), y + 1, 7, 3);
    c.fillStyle = '#f6e1bb'; c.fillRect(x + (p.facing > 0 ? 11 : 2), y + 4, 1, 1);
    c.fillStyle = '#454b55';
    if (p.facing > 0) c.fillRect(x + 10, y + 9, 9, 3); else c.fillRect(x - 7, y + 9, 9, 3);
    c.fillStyle = '#f8cc62'; c.fillRect(x + (p.facing > 0 ? 17 : -7), y + 9, 2, 3);
    if (p.crouching) { c.fillStyle = coat; c.fillRect(x, y + 10, 12, 4); }
  }
}
