import { POWERUPS, WEAPONS, buildShots, getWeapon } from './combat.js';
import { ENEMY_TYPES, getEnemyType } from './actors.js';
import { LEVELS, bossPhaseAtHealth, canExitStage, nextLevelIndex } from './levels.js';
import { activatePowerup, applyKonamiReward, CHECKPOINTS, COMBAT_BALANCE, newlyReachedCheckpoints, resolvePlayerHit, scaleBossHealth } from './mechanics.js';

const WIDTH = 320;
const HEIGHT = 180;
const FLOOR = 155;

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
    this.gamepadState = { previousWeapon: false, nextWeapon: false, pause: false };
    this.onKeyDown = (event) => this.keys.add(event.code);
    this.onKeyUp = (event) => this.keys.delete(event.code);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.reset();
  }

  reset(hero = { id: 'malena', color: '#62e6c6', speed: 1, jump: 1 }) {
    this.hero = hero;
    this.player = { x: 28, y: FLOOR - 21, w: 12, h: 21, vy: 0, facing: 1, onGround: true, crouching: false, invulnerable: 0, shotFlash: 0, animTime: 0, dying: false };
    this.score = 0;
    this.lives = 3;
    this.deathTimer = 0;
    this.shotCooldown = 0;
    this.elapsed = 0;
    this.weaponIndex = 0;
    this.powerups = { speed: 0, shield: 0 };
    this.bullets = [];
    this.enemyBullets = [];
    this.particles = [];
    this.loadLevel(0);
  }

  loadLevel(index) {
    this.levelIndex = index;
    this.level = LEVELS[index];
    this.worldWidth = this.level.worldWidth;
    this.camera = 0;
    this.checkpointIndex = -1;
    this.checkpointX = 28;
    this.hazardCooldown = 0;
    this.bullets = [];
    this.enemyBullets = [];
    this.particles = [];
    this.player.x = 28;
    this.player.y = FLOOR - this.player.h;
    this.player.vy = 0;
    this.player.onGround = true;
    this.platforms = Array.from({ length: 5 }, (_, i) => ({
      x: 180 + i * ((this.worldWidth - 420) / 5),
      baseX: 180 + i * ((this.worldWidth - 420) / 5),
      y: [132, 119, 137, 125, 131][i],
      w: [46, 54, 48, 52, 48][i],
      phase: i * 0.8,
    }));
    this.pickups = [
      { x: Math.round(this.worldWidth * 0.13), type: 'weapon', id: 'spread', taken: false },
      { x: Math.round(this.worldWidth * 0.28), type: 'powerup', id: 'speed', taken: false },
      { x: Math.round(this.worldWidth * 0.4), type: 'weapon', id: 'laser', taken: false },
      { x: Math.round(this.worldWidth * 0.53), type: 'powerup', id: 'shield', taken: false },
      { x: Math.round(this.worldWidth * 0.65), type: 'weapon', id: 'flame', taken: false },
      { x: Math.round(this.worldWidth * 0.77), type: 'powerup', id: 'life', taken: false },
      { x: Math.round(this.worldWidth * 0.88), type: 'weapon', id: 'rocket', taken: false },
    ];
    const positions = [0.19, 0.31, 0.43, 0.55, 0.62];
    this.enemies = positions.map((ratio, index) => {
      const type = getEnemyType(this.level.enemyTypes[index % this.level.enemyTypes.length]);
      const isAir = type.kind === 'air';
      const width = type.width || (isAir ? 16 : 14);
      const height = type.height || (isAir ? 12 : 16);
      return {
        id: `${this.level.id}-${type.id}-${index}`,
        ...type,
        typeId: type.id,
        x: Math.round(this.worldWidth * ratio),
        y: isAir ? FLOOR - 50 - (index % 2) * 10 : FLOOR - height,
        baseY: isAir ? FLOOR - 50 - (index % 2) * 10 : FLOOR - height,
        w: width,
        h: height,
        maxHp: type.hp,
        alive: true,
        active: true,
        phase: index * 0.9,
        cooldown: 1.1 + (index % 3) * 0.5,
        facing: -1,
        travelDirection: index % 2 === 0 ? 1 : -1,
      };
    });
    const bossRows = [this.level.miniBoss, this.level.boss];
    bossRows.forEach((definition, order) => {
      const health = scaleBossHealth(definition.health, Boolean(definition.phases?.length));
      this.enemies.push({
        id: `${this.level.id}-boss-${order}`,
        typeId: 'boss',
        name: definition.name,
        pattern: definition.pattern,
        attack: definition.attack,
        phases: definition.phases || [],
        color: definition.color,
        isBoss: true,
        bossOrder: order,
        x: Math.round(this.worldWidth * (order === 0 ? 0.7 : 0.87)),
        y: FLOOR - 36,
        baseY: FLOOR - 36,
        w: 30,
        h: 36,
        hp: health,
        maxHp: health,
        alive: true,
        active: false,
        cooldown: 1.2,
        phase: 0,
        facing: -1,
      });
    });
    this.callbacks.onLevelChange?.(this.level, index);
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

  pressControl(code, pressed) {
    if (pressed) this.keys.add(code);
    else this.keys.delete(code);
  }

  applySecretCode() {
    const reward = applyKonamiReward({ lives: this.lives, score: this.score });
    this.lives = reward.lives;
    this.score = reward.score;
    this.callbacks.onLives?.(this.lives);
    this.callbacks.onScore?.(this.score);
    this.callbacks.onPowerUp?.('MODO 1983: VIDA EXTRA + 1983 PUNTOS');
    this.emit('power');
    return reward;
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

  readGamepad() {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return null;
    try { return Array.from(navigator.getGamepads()).find((pad) => pad?.connected) || null; } catch { return null; }
  }

  update(dt) {
    this.elapsed += dt;
    if (this.level.mechanic.effect === 'platforms') {
      for (const platform of this.platforms) platform.x = platform.baseX + Math.sin(this.elapsed * 1.4 + platform.phase) * 24;
    }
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
    const pad = this.readGamepad();
    const padButton = (index) => Boolean(pad?.buttons?.[index]?.pressed || (pad?.buttons?.[index]?.value ?? 0) > 0.6);
    const axisX = pad?.axes?.[0] || 0;
    const axisY = pad?.axes?.[1] || 0;
    const left = this.keys.has('ArrowLeft') || this.keys.has('KeyA') || axisX < -0.3 || padButton(14);
    const right = this.keys.has('ArrowRight') || this.keys.has('KeyD') || axisX > 0.3 || padButton(15);
    const down = this.keys.has('ArrowDown') || this.keys.has('KeyS') || axisY > 0.35 || padButton(13) || padButton(1);
    const up = this.keys.has('ArrowUp') || this.keys.has('KeyW') || axisY < -0.35 || padButton(12);
    const jump = up || this.keys.has('Space') || padButton(0);
    const fire = this.keys.has('KeyX') || this.keys.has('KeyJ') || padButton(2) || padButton(7);
    if (padButton(9) && !this.gamepadState.pause) { this.gamepadState.pause = true; this.callbacks.onPauseRequest?.(); return; }
    this.gamepadState.pause = padButton(9);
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
    const previousWeapon = padButton(4), nextWeapon = padButton(5);
    if (previousWeapon && !this.gamepadState.previousWeapon) this.cycleWeapon(-1);
    if (nextWeapon && !this.gamepadState.nextWeapon) this.cycleWeapon(1);
    this.gamepadState.previousWeapon = previousWeapon;
    this.gamepadState.nextWeapon = nextWeapon;

    if (left) p.facing = -1;
    if (right) p.facing = 1;
    p.crouching = down && p.onGround;
    p.h = p.crouching ? 13 : 21;
    if (left) p.x -= speed * dt;
    if (right) p.x += speed * dt;
    if (this.level.mechanic.effect === 'wind') p.x += Math.sin(this.elapsed * 1.7) * 7 * dt;
    if (this.level.mechanic.effect === 'conveyor' && p.onGround && p.x > this.worldWidth * 0.3 && p.x < this.worldWidth * 0.72) p.x += 18 * dt;
    p.x = Math.max(8, Math.min(this.worldWidth - 18, p.x));
    if (left || right) p.animTime += dt * (this.hero.speed || 1) * 13;

    if (jump && p.onGround && !p.crouching) {
      p.vy = -164 * (this.hero.jump || 1);
      p.onGround = false;
      this.emit('jump');
    }
    p.vy += (this.level.mechanic.effect === 'gravity' ? 260 : 430) * dt;
    p.y += p.vy * dt;
    const previousBottom = p.y + p.h - p.vy * dt;
    p.onGround = false;
    if (p.y + p.h >= FLOOR) {
      p.y = FLOOR - p.h;
      p.vy = 0;
      p.onGround = true;
    }
    for (const platform of this.platforms) {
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
    this.updateEnemyBullets(dt);
    this.updateWorldHazards();
    this.updateTimers(dt);
    this.updateCheckpoints();
    this.particles = this.particles.filter((particle) => (particle.life -= dt) > 0);
    for (const particle of this.particles) { particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.vy += 80 * dt; }

    this.camera = Math.max(0, Math.min(this.worldWidth - WIDTH, p.x - 104));
    const bosses = this.enemies.filter((enemy) => enemy.isBoss);
    if (canExitStage(p.x, this.worldWidth, bosses)) {
      const next = nextLevelIndex(this.levelIndex);
      if (next === null) {
        this.stop();
        this.callbacks.onVictory?.(this.score);
      } else {
        this.score += 250;
        this.callbacks.onScore?.(this.score);
        this.loadLevel(next);
      }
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
        if (!enemy.alive || enemy.active === false || bullet.hits.includes(enemy.id)) continue;
        const overlaps = bullet.x >= enemy.x - 2 && bullet.x <= enemy.x + enemy.w + 2 && bullet.y >= enemy.y && bullet.y <= enemy.y + enemy.h;
        if (!overlaps) continue;
        this.hitEnemy(enemy, bullet.damage, bullet);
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
    this.bullets = this.bullets.filter((bullet) => bullet.life > 0 && bullet.x > -12 && bullet.x < this.worldWidth + 12 && bullet.y > -12 && bullet.y < HEIGHT + 12);
  }

  hitEnemy(enemy, damage, bullet = null) {
    if (enemy.behavior === 'front-guard' && bullet && Math.sign(bullet.vx) === -enemy.facing) damage = Math.max(1, damage - 1);
    enemy.hp -= damage;
    if (enemy.isBoss) this.callbacks.onBossState?.({ name: enemy.name, hp: Math.max(0, enemy.hp), maxHp: enemy.maxHp, phase: this.getBossPhase(enemy).name });
    if (enemy.hp <= 0) {
      enemy.alive = false;
      this.score += enemy.isBoss ? 600 : 100;
      this.callbacks.onScore?.(this.score);
      this.emit('hit');
      this.burst(enemy.x + enemy.w / 2, enemy.y + 5, enemy.isBoss ? enemy.color : '#ffd166');
      if (enemy.isBoss) {
        this.callbacks.onBossDefeated?.(enemy.name);
      } else if (enemy.behavior === 'split-on-hit' && !enemy.hasSplit) {
        enemy.hasSplit = true;
        for (let i = 0; i < 2; i++) this.enemies.push({
          ...getEnemyType('patrol'), id: `${enemy.id}-split-${i}`, typeId: 'patrol',
          x: enemy.x + (i ? 12 : -12), y: enemy.y + 3, baseY: enemy.y + 3,
          w: 9, h: 12, hp: 1, maxHp: 1, alive: true, active: true, phase: i, cooldown: 2, facing: -1, small: true,
        });
      }
    } else {
      this.burst(enemy.x + enemy.w / 2, enemy.y + 5, enemy.isBoss ? enemy.color : '#ff9d42');
    }
  }

  updateEnemies(dt) {
    const p = this.player;
    this.activateBosses();
    for (const enemy of this.enemies) {
      if (!enemy.alive || enemy.active === false) continue;
      enemy.phase += dt;
      if (enemy.isBoss) {
        this.updateBoss(enemy, dt);
        continue;
      }
      const distance = p.x - enemy.x;
      enemy.facing = distance < 0 ? -1 : 1;
      switch (enemy.behavior) {
        case 'patrol':
          enemy.x += Math.sin(enemy.phase * 2.2) * enemy.speed * dt;
          break;
        case 'charge':
          if (Math.abs(distance) < 230) enemy.x += Math.sign(distance) * enemy.speed * dt;
          else enemy.x += Math.sin(enemy.phase * 1.8) * enemy.speed * 0.25 * dt;
          break;
        case 'vehicle-charge':
          enemy.x += enemy.travelDirection * enemy.speed * dt;
          if (enemy.x < this.camera - 20 || enemy.x > this.worldWidth - enemy.w - 8) enemy.travelDirection *= -1;
          break;
        case 'sine-flight':
          enemy.y = enemy.baseY + Math.sin(enemy.phase * 2.8) * 16;
          enemy.x += Math.sin(enemy.phase) * enemy.speed * 0.25 * dt;
          break;
        case 'hop':
          enemy.y = enemy.baseY - Math.abs(Math.sin(enemy.phase * 3.2)) * 18;
          enemy.x += Math.sin(enemy.phase) * enemy.speed * 0.45 * dt;
          break;
        case 'aimed-shot':
        case 'turret-burst':
        case 'paper-fan':
          enemy.cooldown -= dt;
          if (enemy.cooldown <= 0 && Math.abs(distance) < 280) this.fireEnemyPattern(enemy);
          break;
        case 'front-guard':
          if (Math.abs(distance) < 140) enemy.x += Math.sign(distance) * enemy.speed * dt;
          break;
        case 'split-on-hit':
          enemy.x += Math.sin(enemy.phase * 2) * enemy.speed * 0.6 * dt;
          break;
        default:
          enemy.x += Math.sin(enemy.phase * 2) * 10 * dt;
      }
      enemy.x = Math.max(8, Math.min(this.worldWidth - 24, enemy.x));
      const overlaps = p.x < enemy.x + enemy.w && p.x + p.w > enemy.x && p.y < enemy.y + enemy.h && p.y + p.h > enemy.y;
      if (overlaps && p.invulnerable <= 0) this.damagePlayer();
    }
    const blockingBoss = this.enemies.find((enemy) => enemy.isBoss && enemy.alive && enemy.active);
    if (blockingBoss && p.x > blockingBoss.x - p.w - 2) p.x = blockingBoss.x - p.w - 2;
  }

  activateBosses() {
    const mini = this.enemies.find((enemy) => enemy.isBoss && enemy.bossOrder === 0);
    const final = this.enemies.find((enemy) => enemy.isBoss && enemy.bossOrder === 1);
    if (mini?.alive && !mini.active && this.player.x >= mini.x - 145) {
      mini.active = true;
      this.callbacks.onBossWarning?.(mini.name);
      this.callbacks.onBossState?.({ name: mini.name, hp: mini.hp, maxHp: mini.maxHp, phase: this.getBossPhase(mini).name });
    }
    if (mini && !mini.alive && final?.alive && !final.active && this.player.x >= final.x - 145) {
      final.active = true;
      this.callbacks.onBossWarning?.(final.name);
      this.callbacks.onBossState?.({ name: final.name, hp: final.hp, maxHp: final.maxHp, phase: this.getBossPhase(final).name });
    }
  }

  getBossPhase(boss) {
    return bossPhaseAtHealth(boss, boss.hp);
  }

  updateBoss(boss, dt) {
    boss.y = boss.baseY + Math.sin(this.elapsed * 2 + boss.bossOrder) * (boss.bossOrder ? 3 : 7);
    boss.cooldown -= dt;
    if (boss.cooldown <= 0) this.fireBossPattern(boss);
    const p = this.player;
    const touchesPlayer = p.x < boss.x + boss.w && p.x + p.w > boss.x && p.y < boss.y + boss.h && p.y + p.h > boss.y;
    if (touchesPlayer && p.invulnerable <= 0) this.damagePlayer();
  }

  fireEnemyPattern(enemy) {
    const p = this.player;
    const originX = enemy.x + enemy.w / 2, originY = enemy.y + enemy.h / 2;
    const aimed = Math.atan2((p.y + p.h / 2) - originY, (p.x + p.w / 2) - originX);
    const angles = enemy.behavior === 'paper-fan' ? [-0.38, -0.18, 0, 0.18, 0.38] : enemy.behavior === 'turret-burst' ? [-0.16, 0, 0.16] : [0];
    for (const offset of angles) this.spawnEnemyBullet(originX, originY, Math.cos(aimed + offset) * COMBAT_BALANCE.enemyProjectileSpeed, Math.sin(aimed + offset) * COMBAT_BALANCE.enemyProjectileSpeed, enemy.color || '#ff8b67');
    enemy.cooldown = enemy.behavior === 'turret-burst' ? 4.2 : enemy.behavior === 'paper-fan' ? 3.8 : 3.4;
  }

  fireBossPattern(boss) {
    const phase = this.getBossPhase(boss);
    const attack = phase.attack || boss.attack;
    const p = this.player;
    const ox = boss.x + boss.w / 2, oy = boss.y + boss.h / 2;
    const aim = Math.atan2((p.y + p.h / 2) - oy, (p.x + p.w / 2) - ox);
    const emit = (angle, speed = COMBAT_BALANCE.bossProjectileSpeed) => this.spawnEnemyBullet(ox, oy, Math.cos(angle) * speed, Math.sin(angle) * speed, boss.color || '#ff715f', 3);
    if (attack.includes('orbit') || attack.includes('pulse')) {
      for (let i = 0; i < 8; i++) emit((Math.PI * 2 * i) / 8 + boss.phase, COMBAT_BALANCE.bossProjectileSpeed);
    } else if (attack.includes('charge') || attack.includes('advance')) {
      boss.x += Math.sign(p.x - boss.x) * 26;
      for (const offset of [-0.3, 0, 0.3]) emit(aim + offset);
    } else if (attack.includes('suction')) {
      p.x += Math.sign(boss.x - p.x) * 14;
      for (const offset of [-0.2, 0.2]) emit(aim + offset);
    } else if (attack.includes('sweep') || attack.includes('pendulum')) {
      for (let i = -2; i <= 2; i++) emit(aim + i * 0.24 + Math.sin(boss.phase) * 0.2);
    } else if (attack.includes('grid') || attack.includes('rewrite') || attack.includes('decree')) {
      for (const x of [0.2, 0.42, 0.64, 0.84]) this.spawnEnemyBullet(this.camera + WIDTH * x, 20, 0, COMBAT_BALANCE.bossProjectileSpeed, boss.color || '#e5c15d', 3);
    } else if (attack.includes('fan') || attack.includes('wave') || attack.includes('barrage') || attack.includes('crossfire') || attack.includes('echo') || attack.includes('decoy') || attack.includes('salvo')) {
      for (const offset of [-0.36, -0.18, 0, 0.18, 0.36]) emit(aim + offset);
    } else {
      emit(aim);
    }
    boss.cooldown = Math.max(2, COMBAT_BALANCE.bossAttackIntervalSeconds - boss.bossOrder * 0.15);
  }

  spawnEnemyBullet(x, y, vx, vy, color, size = 2) {
    this.enemyBullets.push({ x, y, vx, vy, color, size, life: 4 });
  }

  updateEnemyBullets(dt) {
    const p = this.player;
    for (const bullet of this.enemyBullets) {
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;
      bullet.life -= dt;
      if (bullet.x >= p.x && bullet.x <= p.x + p.w && bullet.y >= p.y && bullet.y <= p.y + p.h && p.invulnerable <= 0) {
        this.damagePlayer();
        bullet.life = 0;
      }
    }
    this.enemyBullets = this.enemyBullets.filter((bullet) => bullet.life > 0 && bullet.x > this.camera - 20 && bullet.x < this.camera + WIDTH + 20 && bullet.y > -20 && bullet.y < HEIGHT + 20);
  }

  updateWorldHazards() {
    if (this.level.mechanic.effect !== 'trenches' || !this.player.onGround || this.hazardCooldown > 0) return;
    const trench = [0.46, 0.73].some((ratio) => Math.abs(this.player.x - this.worldWidth * ratio) < 9);
    if (trench) {
      this.hazardCooldown = 1.8;
      this.damagePlayer();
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
    p.invulnerable = COMBAT_BALANCE.playerInvulnerabilitySeconds;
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
    if (this.hazardCooldown > 0) this.hazardCooldown = Math.max(0, this.hazardCooldown - dt);
  }

  updateCheckpoints() {
    for (const index of newlyReachedCheckpoints(this.player.x, this.checkpointIndex)) {
      this.checkpointIndex = index;
      this.checkpointX = CHECKPOINTS[index];
      this.callbacks.onCheckpoint?.(index + 1);
    }
  }

  cycleWeapon(direction) {
    this.weaponIndex = (this.weaponIndex + direction + WEAPONS.length) % WEAPONS.length;
    this.publishWeapon();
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
    const palette = this.level.palette;
    c.clearRect(0, 0, WIDTH, HEIGHT);
    c.fillStyle = palette.horizon; c.fillRect(0, 0, WIDTH, HEIGHT);
    c.fillStyle = palette.sky; c.fillRect(0, 0, WIDTH, 63);
    c.fillStyle = palette.far;
    for (let x = -50 - (cam * 0.15 % 80); x < WIDTH + 80; x += 80) {
      if (['puerto', 'ferrocarril', 'ciudad-industrial', 'oficina-nocturna', 'arena-de-la-grieta'].includes(this.level.theme)) {
        c.fillRect(x + 5, 57, 28, 50); c.fillRect(x + 9, 47, 20, 12);
        c.fillStyle = palette.accent;
        for (let row = 0; row < 3; row++) c.fillRect(x + 10 + row * 6, 65, 3, 4);
        c.fillStyle = palette.far;
      } else {
        c.fillRect(x, 62, 40, 46); c.fillRect(x + 10, 48, 22, 24);
        c.fillStyle = palette.accent; c.fillRect(x + 12, 70, 4, 3); c.fillRect(x + 28, 81, 3, 4);
        c.fillStyle = palette.far;
      }
    }
    c.fillStyle = palette.accent; c.fillRect(0, 105, WIDTH, 15);
    c.fillStyle = palette.ground; c.fillRect(0, FLOOR, WIDTH, HEIGHT - FLOOR);
    for (let x = -((cam * 0.6) % 18); x < WIDTH; x += 18) {
      c.fillStyle = x % 36 === 0 ? palette.far : palette.platform; c.fillRect(x, FLOOR - 2, 9, 3);
      c.fillStyle = palette.accent; c.fillRect(x + 5, FLOOR + 7, 3, 2);
    }
    for (const platform of this.platforms) {
      const x = Math.round(platform.x - cam);
      if (x + platform.w < 0 || x > WIDTH) continue;
      c.fillStyle = palette.platform; c.fillRect(x, platform.y, platform.w, 5);
      c.fillStyle = palette.accent; c.fillRect(x, platform.y, platform.w, 2);
      c.fillStyle = palette.ground; c.fillRect(x + 5, platform.y + 5, 3, FLOOR - platform.y - 5);
    }
    for (const checkpoint of CHECKPOINTS) this.drawCheckpoint(checkpoint, cam);
    for (const pickup of this.pickups) if (!pickup.taken) this.drawPickup(pickup, cam);
    const signX = this.worldWidth - 72 - cam;
    if (signX > -40 && signX < WIDTH + 20) {
      c.fillStyle = '#634932'; c.fillRect(signX, FLOOR - 32, 4, 32);
      c.fillStyle = '#f2d48a'; c.fillRect(signX - 18, FLOOR - 44, 42, 15);
      c.fillStyle = '#613d32'; c.font = '6px monospace'; c.fillText('ESTABILIDAD →', signX - 16, FLOOR - 34);
    }
    for (const enemy of this.enemies) if (enemy.alive && enemy.active !== false) this.drawEnemy(enemy, cam, time);
    for (const bullet of this.enemyBullets) this.drawEnemyBullet(bullet, cam);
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
    if (x < -48 || x > WIDTH + 48) return;
    if (enemy.isBoss) {
      c.fillStyle = '#202b36'; c.fillRect(x + 3, y + 10, enemy.w - 6, enemy.h - 10);
      c.fillStyle = enemy.color; c.fillRect(x + 2, y + 5, enemy.w - 4, 19);
      c.fillStyle = '#f0d7a0'; c.fillRect(x + 8, y + 9, enemy.w - 16, 5);
      c.fillStyle = '#26343d'; c.fillRect(x + 10, y + 11, 2, 2); c.fillRect(x + enemy.w - 12, y + 11, 2, 2);
      c.fillStyle = '#202b36'; c.fillRect(x + 4, y + enemy.h - 3, 7, 4); c.fillRect(x + enemy.w - 11, y + enemy.h - 3, 7, 4);
      c.fillStyle = '#101a24'; c.fillRect(x - 4, y - 5, enemy.w + 8, 3);
      c.fillStyle = '#ff7465'; c.fillRect(x - 4, y - 5, (enemy.w + 8) * Math.max(0, enemy.hp / enemy.maxHp), 3);
      c.fillStyle = '#fff0d0'; c.font = '6px monospace'; c.fillText(enemy.name.toUpperCase(), x - 8, y - 8);
      return;
    }
    const wobble = Math.sin(time / 130 + enemy.phase) > 0 ? 1 : 0;
    c.fillStyle = '#26323b';
    if (enemy.behavior === 'vehicle-charge') {
      c.fillStyle = enemy.color; c.fillRect(x, y + 3, enemy.w, enemy.h - 4);
      c.fillStyle = '#e9d8ae'; c.fillRect(x + 4, y, enemy.w - 8, 6);
      c.fillStyle = '#26323b'; c.fillRect(x + 3, y + enemy.h - 3, 5, 4); c.fillRect(x + enemy.w - 8, y + enemy.h - 3, 5, 4);
    } else if (enemy.kind === 'air') {
      c.fillStyle = enemy.color; c.fillRect(x + 3, y + 3 + wobble, enemy.w - 6, enemy.h - 5);
      c.fillRect(x, y + 5, 5, 3); c.fillRect(x + enemy.w - 5, y + 5, 5, 3);
      c.fillStyle = '#17242b'; c.fillRect(x + 6, y + 5, 2, 2);
      return;
    }
    if (enemy.behavior === 'turret-burst') {
      c.fillStyle = enemy.color; c.fillRect(x + 1, y + 3, enemy.w - 2, enemy.h - 3);
      c.fillStyle = '#222d36'; c.fillRect(x + 4, y, 7, 6); c.fillRect(x + (enemy.facing > 0 ? enemy.w - 3 : -5), y + 8, 8, 3);
    } else {
      c.fillStyle = enemy.color || '#cf6758'; c.fillRect(x + 1, y + 1, enemy.w - 2, 7);
      c.fillStyle = '#26323b'; c.fillRect(x + 2, y + 7, enemy.w - 4, enemy.h - 9);
      c.fillStyle = '#f1d39a'; c.fillRect(x + 3, y + 3, enemy.w - 6, 3);
      if (enemy.behavior === 'front-guard') { c.fillStyle = '#c9d4db'; c.fillRect(x + (enemy.facing > 0 ? enemy.w - 3 : 0), y + 5, 4, 11); }
      if (enemy.behavior === 'paper-fan') { c.fillStyle = '#f5e8bd'; c.fillRect(x - 2, y + 2, 4, 5); }
      c.fillStyle = '#222d32'; c.fillRect(x + 2, y + enemy.h - 3, 4, 3); c.fillRect(x + enemy.w - 6, y + enemy.h - 3, 4, 3);
    }
  }

  drawEnemyBullet(bullet, cam) {
    const c = this.ctx, x = Math.round(bullet.x - cam), y = Math.round(bullet.y);
    c.fillStyle = bullet.color; c.fillRect(x - bullet.size, y - bullet.size, bullet.size * 2, bullet.size * 2);
    c.fillStyle = '#fff2cd'; c.fillRect(x - 1, y - 1, 2, 2);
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
