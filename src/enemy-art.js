import { ENEMY_TYPES } from './actors.js';

// Original code-authored 16-bit pixel art for the ten roster enemies.
// Every sprite is drawn from flat fillRect scanlines so it stays crisp and
// deterministic on the 320x180 canvas, with no external assets.

const INK = '#101722';
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const keyframe = (t, phase, speed) => (Math.sin(t * speed + phase) > 0 ? 1 : 0);

function drawPatrol(p, t, phase) {
  const step = keyframe(t, phase, 9);
  // coat tails and clipboard in the trailing hand
  p.rect(2, 14, 4, 7, INK);
  p.rect(3, 15, 3, 5, '#9c4436');
  p.rect(1, 19, 3, 3, INK);
  p.rect(2, 20, 2, 2, '#cf6758');
  p.rect(1, 9, 4, 6, INK);
  p.rect(2, 10, 2, 4, '#e4d6b0');
  p.rect(2, 9, 2, 1, '#8a5c3a');
  // terracotta night-watchman coat
  p.rect(5, 8, 10, 12, INK);
  p.rect(6, 9, 8, 10, '#cf6758');
  p.rect(6, 9, 2, 10, '#9c4436');
  p.rect(11, 10, 2, 4, '#e78a72');
  // belt with brass buckle and satchel
  p.rect(6, 15, 8, 2, '#3b2b2a');
  p.rect(10, 15, 2, 2, '#e6c37a');
  p.rect(5, 16, 4, 5, INK);
  p.rect(6, 17, 2, 3, '#8a5c3a');
  p.rect(6, 17, 2, 1, '#b07a4a');
  // face
  p.rect(11, 3, 7, 7, INK);
  p.rect(12, 4, 5, 5, '#e8b590');
  p.rect(15, 5, 1, 2, INK);
  p.rect(12, 5, 2, 1, '#c98a63');
  // antique round helmet with brim and chin strap
  p.rect(10, 0, 9, 4, INK);
  p.rect(11, 1, 7, 2, '#b98b4e');
  p.rect(12, 1, 3, 1, '#e6c37a');
  p.rect(9, 3, 11, 2, INK);
  p.rect(10, 3, 9, 1, '#8f6a3a');
  p.rect(12, 6, 1, 2, '#6d4f2d');
  // lantern pole, arm and glowing lantern
  p.rect(19, 5, 2, 13, INK);
  p.rect(20, 6, 1, 11, '#57606e');
  p.rect(15, 11, 4, 3, INK);
  p.rect(16, 12, 2, 1, '#e8b590');
  p.rect(17, 2, 5, 5, INK);
  p.rect(18, 3, 3, 3, '#ffd97a');
  p.rect(19, 4, 1, 1, '#fff3c4');
  p.rect(18, 1, 3, 1, '#b98b4e');
  // two walking leg frames
  if (step) {
    p.rect(5, 19, 5, 5, INK);
    p.rect(6, 20, 3, 4, '#3a4152');
    p.rect(4, 23, 6, 3, INK);
    p.rect(5, 24, 4, 2, '#191f2b');
    p.rect(11, 19, 5, 5, INK);
    p.rect(12, 20, 3, 4, '#4a5266');
    p.rect(12, 23, 6, 3, INK);
    p.rect(13, 24, 4, 2, '#191f2b');
  } else {
    p.rect(6, 19, 5, 5, INK);
    p.rect(7, 20, 3, 4, '#4a5266');
    p.rect(5, 23, 6, 3, INK);
    p.rect(6, 24, 4, 2, '#191f2b');
    p.rect(12, 19, 5, 5, INK);
    p.rect(13, 20, 3, 4, '#3a4152');
    p.rect(13, 23, 6, 3, INK);
    p.rect(14, 24, 4, 2, '#191f2b');
  }
}

function drawCharger(p, t, phase) {
  const stride = keyframe(t, phase, 11);
  const scarf = keyframe(t, phase, 8);
  // trailing kerchief scarf
  const scarfY = scarf ? 6 : 7;
  p.rect(0, scarfY, 7, 3, INK);
  p.rect(1, scarfY + 1, 5, 1, '#f5e2b3');
  p.rect(2, scarfY + 3, 4, 2, INK);
  p.rect(3, scarfY + 4, 2, 1, '#e4cd9c');
  // message tube strapped on the back
  p.rect(5, 11, 7, 4, INK);
  p.rect(6, 12, 5, 2, '#e5bf6a');
  p.rect(7, 12, 1, 2, '#a87f36');
  p.rect(10, 12, 1, 2, '#a87f36');
  // back arm
  p.rect(6, 9, 4, 3, INK);
  p.rect(7, 10, 3, 1, '#b85a2c');
  // long animated stride
  if (stride) {
    p.rect(3, 18, 6, 3, INK);
    p.rect(4, 19, 4, 1, '#b85a2c');
    p.rect(1, 21, 5, 3, INK);
    p.rect(2, 22, 3, 1, '#191f2b');
    p.rect(13, 17, 6, 3, INK);
    p.rect(14, 18, 4, 1, '#ef8b45');
    p.rect(16, 20, 6, 3, INK);
    p.rect(17, 21, 4, 1, '#191f2b');
  } else {
    p.rect(5, 17, 5, 3, INK);
    p.rect(6, 18, 3, 1, '#ef8b45');
    p.rect(3, 20, 5, 3, INK);
    p.rect(4, 21, 3, 1, '#191f2b');
    p.rect(13, 18, 6, 3, INK);
    p.rect(14, 19, 4, 1, '#b85a2c');
    p.rect(15, 21, 6, 3, INK);
    p.rect(16, 22, 4, 1, '#191f2b');
  }
  // forward-leaning orange dispatch runner torso
  p.rect(8, 7, 10, 11, INK);
  p.rect(9, 8, 8, 9, '#ef8b45');
  p.rect(9, 14, 8, 3, '#b85a2c');
  p.rect(10, 9, 3, 4, '#ffb56b');
  p.rect(13, 10, 3, 4, '#f5e2b3');
  p.rect(14, 11, 1, 1, '#b85a2c');
  // pumping front arm
  if (stride) {
    p.rect(16, 10, 5, 3, INK);
    p.rect(17, 11, 4, 1, '#ef8b45');
    p.rect(20, 11, 2, 2, '#f0b98e');
  } else {
    p.rect(14, 12, 5, 3, INK);
    p.rect(15, 13, 4, 1, '#ef8b45');
    p.rect(19, 13, 2, 2, '#f0b98e');
  }
  // head and cap with visor
  p.rect(13, 2, 8, 7, INK);
  p.rect(14, 3, 6, 5, '#f0b98e');
  p.rect(18, 4, 1, 2, INK);
  p.rect(15, 6, 3, 1, '#b87a58');
  p.rect(12, 0, 9, 4, INK);
  p.rect(13, 1, 7, 2, '#d94f35');
  p.rect(14, 1, 3, 1, '#f07a58');
  p.rect(20, 2, 4, 2, INK);
  p.rect(20, 2, 3, 1, '#b03a26');
  p.rect(11, 3, 3, 2, '#f5e2b3');
}

function drawFlyer(p, t, phase) {
  const up = keyframe(t, phase, 12);
  // luminous tail feathers
  p.rect(1, 9, 6, 3, INK);
  p.rect(2, 10, 5, 1, '#e9fffb');
  p.rect(0, 12, 5, 3, INK);
  p.rect(1, 13, 4, 1, '#73d2c6');
  p.rect(3, 15, 5, 2, INK);
  p.rect(4, 15, 4, 1, '#b8f2e8');
  // far wing beats opposite to the near wing
  if (up) {
    p.rect(9, 12, 8, 5, INK);
    p.rect(10, 13, 6, 3, '#3d8f8a');
    p.rect(11, 13, 3, 1, '#73d2c6');
  } else {
    p.rect(9, 1, 8, 5, INK);
    p.rect(10, 2, 6, 3, '#3d8f8a');
    p.rect(11, 2, 3, 1, '#73d2c6');
  }
  // clockwork teal body
  p.circle(13, 10, 6, INK);
  p.circle(13, 10, 5, '#73d2c6');
  p.circle(14, 12, 3, '#b8f2e8');
  // brass gear on the chest
  p.circle(11, 10, 3, '#d9a441');
  p.circle(11, 10, 1, '#7a5a22');
  p.rect(7, 9, 1, 2, '#f2ce7a');
  p.rect(14, 9, 1, 3, '#f2ce7a');
  p.rect(10, 6, 2, 1, '#f2ce7a');
  p.rect(10, 13, 2, 1, '#f2ce7a');
  // brass winding key on the back
  p.rect(6, 4, 4, 6, INK);
  p.rect(7, 5, 1, 4, '#d9a441');
  p.rect(5, 6, 2, 2, '#f2ce7a');
  p.rect(5, 8, 2, 1, '#b98b4e');
  p.circle(8, 4, 2, '#f2ce7a');
  p.rect(8, 4, 1, 1, INK);
  // head and crest
  p.rect(18, 5, 7, 7, INK);
  p.rect(19, 6, 5, 5, '#73d2c6');
  p.rect(17, 3, 5, 3, '#d9a441');
  p.rect(16, 2, 3, 2, '#b98b4e');
  p.rect(21, 7, 2, 2, INK);
  p.rect(21, 7, 1, 1, '#fff4c8');
  // luminous beak
  p.rect(24, 8, 4, 2, INK);
  p.rect(25, 8, 3, 1, '#ffe27a');
  p.rect(26, 10, 3, 2, INK);
  p.rect(26, 10, 2, 1, '#d9a441');
  p.rect(28, 8, 1, 1, '#fff8d0');
  // tucked clockwork feet
  p.rect(12, 16, 3, 2, '#b98b4e');
  p.rect(15, 17, 3, 2, '#d9a441');
  // near wing beats with animated up/down frames
  if (up) {
    p.rect(9, 0, 9, 5, INK);
    p.rect(10, 1, 7, 3, '#4aa9a1');
    p.rect(11, 1, 4, 1, '#b8f2e8');
    p.rect(12, 2, 2, 1, '#e9fffb');
  } else {
    p.rect(9, 14, 9, 5, INK);
    p.rect(10, 15, 7, 3, '#4aa9a1');
    p.rect(11, 15, 4, 1, '#b8f2e8');
    p.rect(12, 17, 2, 1, '#e9fffb');
  }
}

function drawSniper(p, t, phase) {
  const sway = keyframe(t, phase, 3);
  const aim = keyframe(t, phase, 4);
  // long spyglass-rifle pointing forward
  p.rect(13, 12 + aim, 11, 3, INK);
  p.rect(14, 13 + aim, 10, 1, '#8d94a3');
  p.rect(19, 12 + aim, 1, 3, '#b98b4e');
  p.rect(22, 12 + aim, 1, 3, '#b98b4e');
  p.rect(23, 12 + aim, 1, 1, '#e4d2f2');
  p.rect(13, 11 + aim, 3, 2, '#b98b4e');
  // trailing plum coat tails
  p.rect(4, 20, 6, 5, INK);
  p.rect(5, 21, 4, 3, '#7b5a99');
  p.rect(2, 22, 4, 4, INK);
  p.rect(3, 23, 2, 2, '#4e3a63');
  // legs and boots
  p.rect(9, 23, 4, 5, INK);
  p.rect(10, 24, 2, 3, '#2a2338');
  p.rect(14, 23, 4, 5, INK);
  p.rect(15, 24, 2, 3, '#2a2338');
  p.rect(17, 26, 4, 2, INK);
  p.rect(18, 26, 2, 1, '#3b3149');
  // tall lavender coat
  p.rect(9, 12, 9, 12, INK);
  p.rect(10, 13, 7, 10, '#c6a9dc');
  p.rect(10, 13, 2, 8, '#e4d2f2');
  p.rect(14, 14, 3, 6, '#7b5a99');
  p.rect(11, 16, 1, 1, '#d9a441');
  p.rect(11, 19, 1, 1, '#d9a441');
  // arm bracing the rifle
  p.rect(13, 13 + aim, 5, 3, INK);
  p.rect(14, 14 + aim, 4, 1, '#7b5a99');
  p.rect(17, 13 + aim, 2, 2, '#e8b590');
  // face with brass goggles
  p.rect(11, 6 + sway, 7, 7, INK);
  p.rect(12, 7 + sway, 5, 5, '#e8b590');
  p.rect(12, 7 + sway, 5, 2, '#2c2338');
  p.rect(12, 7 + sway, 1, 1, '#9fe8e0');
  p.rect(14, 7 + sway, 1, 1, '#9fe8e0');
  p.rect(15, 9 + sway, 2, 1, '#b87a58');
  // wide rooftop hat with feather
  p.rect(7, 3 + sway, 13, 2, INK);
  p.rect(5, 4 + sway, 16, 2, INK);
  p.rect(6, 4 + sway, 14, 1, '#5d4570');
  p.rect(9, 0 + sway, 7, 4, INK);
  p.rect(10, 1 + sway, 5, 3, '#4a355e');
  p.rect(10, 2 + sway, 5, 1, '#b98b4e');
  p.rect(15, 0 + sway, 4, 2, '#c6a9dc');
  p.rect(17, 0 + sway, 2, 1, '#e4d2f2');
}

function drawHopper(p, t, phase) {
  const hop = keyframe(t, phase, 7);
  const sx = hop ? 0 : 1;
  // scroll antennae ears
  p.rect(5, 0, 4, 3, INK);
  p.rect(6, 1, 2, 1, '#efe1b8');
  p.rect(13, 0, 4, 3, INK);
  p.rect(14, 1, 2, 1, '#efe1b8');
  p.rect(6, 3, 1, 3, '#4f7a45');
  p.rect(14, 3, 1, 3, '#4f7a45');
  // frog-like olive head
  p.rect(4, 5, 14, 8, INK);
  p.rect(5, 6, 12, 6, '#87b873');
  p.rect(5, 6, 4, 2, '#bfe3a0');
  p.rect(6, 4, 4, 4, INK);
  p.rect(7, 5, 2, 2, '#fff4c8');
  p.rect(8, 6, 1, 1, INK);
  p.rect(13, 4, 4, 4, INK);
  p.rect(14, 5, 2, 2, '#fff4c8');
  p.rect(15, 6, 1, 1, INK);
  p.rect(7, 9, 8, 1, '#4f7a45');
  p.rect(8, 10, 6, 1, '#bfe3a0');
  p.rect(7, 11, 8, 3, '#d6e8b0');
  // satchel and strap
  p.rect(2, 11, 5, 6, INK);
  p.rect(3, 12, 3, 4, '#8a5c3a');
  p.rect(3, 12, 3, 1, '#b07a4a');
  p.rect(5, 7, 2, 5, '#6b4526');
  // little arms
  p.rect(1, 13, 3, 2, INK);
  p.rect(2, 14, 2, 1, '#4f7a45');
  p.rect(18, 12, 3, 2, INK);
  p.rect(19, 13, 2, 1, '#4f7a45');
  // hip joints
  p.rect(6, 13, 4, 2, INK);
  p.rect(7, 13, 3, 1, '#4f7a45');
  p.rect(12, 13, 4, 2, INK);
  p.rect(13, 13, 3, 1, '#4f7a45');
  // coiled spring legs with animated zigzag
  p.rect(6 + sx, 15, 4, 2, INK);
  p.rect(7 + sx, 15, 2, 1, hop ? '#d8e2e8' : '#9aa7b2');
  p.rect(7 - sx, 17, 3, 2, INK);
  p.rect(8 - sx, 17, 2, 1, hop ? '#9aa7b2' : '#d8e2e8');
  p.rect(6, 19, 4, 3, INK);
  p.rect(7, 20, 3, 2, '#4f7a45');
  p.rect(12 + sx, 15, 4, 2, INK);
  p.rect(13 + sx, 15, 2, 1, hop ? '#d8e2e8' : '#9aa7b2');
  p.rect(13 - sx, 17, 3, 2, INK);
  p.rect(14 - sx, 17, 2, 1, hop ? '#9aa7b2' : '#d8e2e8');
  p.rect(12, 19, 4, 3, INK);
  p.rect(13, 20, 3, 2, '#4f7a45');
  // wide hopper feet
  p.rect(5, 22, 5, 2, INK);
  p.rect(6, 22, 3, 1, '#87b873');
  p.rect(12, 22, 5, 2, INK);
  p.rect(13, 22, 3, 1, '#87b873');
}

function drawTurret(p, t, phase) {
  const pulse = keyframe(t, phase, 6);
  const rot = t * 6 + phase;
  const kx = Math.round(Math.cos(rot) * 4);
  const ky = Math.round(Math.sin(rot));
  // tripod legs
  p.rect(5, 17, 3, 6, INK);
  p.rect(6, 18, 1, 4, '#4e5666');
  p.rect(18, 17, 3, 6, INK);
  p.rect(19, 18, 1, 4, '#4e5666');
  p.rect(11, 16, 4, 7, INK);
  p.rect(12, 17, 2, 5, '#6f7787');
  p.rect(4, 22, 5, 2, INK);
  p.rect(5, 22, 3, 1, '#3b4350');
  p.rect(17, 22, 5, 2, INK);
  p.rect(18, 22, 3, 1, '#3b4350');
  p.rect(10, 22, 6, 2, INK);
  p.rect(11, 22, 4, 1, '#3b4350');
  // ink-pad base on the ground in front of the tripod
  p.rect(2, 19, 9, 5, INK);
  p.rect(3, 20, 7, 3, '#7d2630');
  p.rect(3, 20, 7, 1, '#c8404a');
  p.rect(4, 21, 2, 1, '#e86a6a');
  // brass stamp cannon body pulsing with recoil
  const by = pulse ? 0 : 1;
  p.rect(5, 6 + by, 14, 9, INK);
  p.rect(6, 7 + by, 12, 7, '#e5c15d');
  p.rect(6, 11 + by, 12, 3, '#9a7a2e');
  p.rect(7, 7 + by, 8, 2, '#fff0b0');
  p.rect(7, 15 + by, 10, 1, '#6f5a22');
  p.rect(7, 10 + by, 1, 1, '#6f5a22');
  p.rect(15, 10 + by, 1, 1, '#6f5a22');
  // red indicator eye
  p.rect(8, 9 + by, 4, 4, INK);
  p.rect(9, 10 + by, 2, 2, pulse ? '#ff7a7a' : '#ff4d4d');
  p.rect(9, 10 + by, 1, 1, '#ffd0d0');
  // stamp muzzle with red ink face
  p.rect(18, 8 + by, 4, 5, INK);
  p.rect(19, 9 + by, 3, 3, '#e5c15d');
  p.rect(22, 7 + by, 4, 7, INK);
  p.rect(23, 8 + by, 2, 5, '#c8404a');
  p.rect(23, 8 + by, 1, 2, '#e86a6a');
  // rotating seal drum and handle
  p.rect(9, 1 + by, 8, 6, INK);
  p.rect(10, 2 + by, 6, 4, '#f4ecd0');
  p.rect(10, 2 + by, 6, 1, '#d9c9a0');
  p.rect(12, 3 + by, 2, 2, '#c8404a');
  p.rect(11, 0 + by, 4, 2, '#9a7a2e');
  p.rect(12 + kx, 1 + by + ky, 3, 2, INK);
  p.rect(13 + kx, 1 + by + ky, 1, 1, '#e5c15d');
}

function drawShield(p, t, phase) {
  const step = keyframe(t, phase, 6);
  const bob = step ? 0 : 1;
  // armored legs
  p.rect(5, 21, 5, 5, INK);
  p.rect(6, 22, 3, 3, '#4a5866');
  p.rect(11, 21, 5, 5, INK);
  p.rect(12, 22, 3, 3, '#4a5866');
  // bulky slate armored body
  p.rect(3, 8 + bob, 15, 14, INK);
  p.rect(4, 9 + bob, 13, 12, '#8fa0ad');
  p.rect(4, 17 + bob, 13, 4, '#4a5866');
  p.rect(5, 10 + bob, 4, 5, '#c6d2da');
  p.rect(5, 10 + bob, 1, 1, '#d8c07a');
  p.rect(15, 10 + bob, 1, 1, '#d8c07a');
  p.rect(5, 19 + bob, 1, 1, '#d8c07a');
  p.rect(15, 19 + bob, 1, 1, '#d8c07a');
  // small domed helmet with eyes peeking over the shield
  p.rect(9, 3 + bob, 10, 7, INK);
  p.rect(10, 4 + bob, 8, 5, '#8fa0ad');
  p.rect(10, 2 + bob, 8, 2, INK);
  p.rect(11, 3 + bob, 6, 1, '#4a5866');
  p.rect(11, 4 + bob, 3, 1, '#c6d2da');
  p.rect(11, 7 + bob, 4, 2, '#1c2432');
  p.rect(12, 7 + bob, 1, 1, '#ffe9a8');
  p.rect(14, 7 + bob, 1, 1, '#ffe9a8');
  // arm gripping the shield
  p.rect(14, 12 + bob, 4, 4, '#4a5866');
  // large filing-cabinet / door shield on the front side
  p.rect(16, 4, 12, 22, INK);
  p.rect(17, 5, 10, 20, '#a9b7c0');
  p.rect(17, 5, 2, 20, '#d5e0e4');
  p.rect(18, 6, 1, 6, '#eef4f5');
  p.rect(19, 7, 7, 4, '#7f8d97');
  p.rect(19, 13, 7, 4, '#7f8d97');
  p.rect(19, 19, 7, 4, '#7f8d97');
  p.rect(20, 8, 4, 1, '#e6eff0');
  p.rect(20, 14, 4, 1, '#e6eff0');
  p.rect(20, 20, 4, 1, '#e6eff0');
  p.rect(19, 10, 4, 2, '#f2e7c2');
  p.rect(17, 6, 1, 1, '#d8c07a');
  p.rect(26, 6, 1, 1, '#d8c07a');
  p.rect(17, 22, 1, 1, '#d8c07a');
  p.rect(26, 22, 1, 1, '#d8c07a');
}

function drawMutant(p, t, phase) {
  const wob = keyframe(t, phase, 5);
  const ox = wob ? 1 : 0;
  const oy = wob ? 0 : 1;
  // protruding archive files on the back
  p.rect(1, 5 + oy, 6, 8, INK);
  p.rect(2, 6 + oy, 4, 6, '#f4f0e0');
  p.rect(2, 5 + oy, 3, 1, '#d9b36a');
  p.rect(2, 9 + oy, 3, 1, '#c9c0a0');
  p.rect(2, 12 + oy, 5, 7, INK);
  p.rect(3, 13 + oy, 3, 5, '#efe8d2');
  p.rect(3, 15 + oy, 2, 1, '#c9c0a0');
  // rolled-paper horns
  p.rect(5 + ox, 0 + oy, 6, 4, INK);
  p.rect(6 + ox, 1 + oy, 4, 2, '#f2e7c2');
  p.rect(8 + ox, 0 + oy, 2, 1, '#c9b98a');
  p.rect(16 + ox, 0 + oy, 6, 4, INK);
  p.rect(17 + ox, 1 + oy, 4, 2, '#f2e7c2');
  p.rect(18 + ox, 0 + oy, 2, 1, '#c9b98a');
  // lime-green rounded archive monster
  p.circle(13 + ox, 12 + oy, 10, INK);
  p.circle(13 + ox, 13 + oy, 9, '#6c9a4b');
  p.circle(13 + ox, 12 + oy, 8, '#b7df71');
  p.circle(10 + ox, 9 + oy, 4, '#e4f7a6');
  // glowing eyes
  p.circle(9 + ox, 10 + oy, 3, INK);
  p.circle(9 + ox, 10 + oy, 2, '#f6ffb0');
  p.circle(17 + ox, 10 + oy, 3, INK);
  p.circle(17 + ox, 10 + oy, 2, '#f6ffb0');
  p.rect(9 + ox, 10 + oy, 1, 1, INK);
  p.rect(17 + ox, 10 + oy, 1, 1, INK);
  // paperclip teeth
  p.rect(9 + ox, 14 + oy, 9, 4, INK);
  p.rect(10 + ox, 15 + oy, 1, 2, '#b9c4cc');
  p.rect(12 + ox, 15 + oy, 1, 1, '#b9c4cc');
  p.rect(14 + ox, 15 + oy, 1, 2, '#b9c4cc');
  p.rect(16 + ox, 15 + oy, 1, 1, '#b9c4cc');
  // folder / clip claws
  p.rect(18, 13, 5, 2, INK);
  p.rect(19, 14, 4, 1, '#6c9a4b');
  p.rect(21, 10, 5, 7, INK);
  p.rect(22, 11, 3, 5, '#d9b36a');
  p.rect(23, 11, 1, 2, '#b9c4cc');
  p.rect(22, 13, 3, 1, '#b08a4a');
  p.rect(2, 15, 4, 2, INK);
  p.rect(3, 16, 3, 1, '#6c9a4b');
  // feet
  p.rect(7 + ox, 20, 5, 4, INK);
  p.rect(8 + ox, 21, 3, 2, '#4f7a45');
  p.rect(15 + ox, 20, 5, 4, INK);
  p.rect(16 + ox, 21, 3, 2, '#4f7a45');
}

function drawPaperwork(p, t, phase) {
  const sway = keyframe(t, phase, 5);
  const stamp = keyframe(t, phase, 4);
  // accordion paper legs
  p.rect(8, 24, 4, 4, INK);
  p.rect(9, 24, 2, 3, '#d8d1b3');
  p.rect(13, 24, 4, 4, INK);
  p.rect(14, 24, 2, 3, '#d8d1b3');
  p.rect(7, 27, 5, 1, INK);
  p.rect(13, 27, 5, 1, INK);
  // fan of documents and sheet wings
  p.rect(1, 13, 5, 8, INK);
  p.rect(2, 14, 3, 6, '#f4f0e0');
  p.rect(2, 16, 3, 1, '#c9c0a0');
  p.rect(2, 18, 2, 1, '#c9c0a0');
  p.rect(0, 9, 4, 6, INK);
  p.rect(1, 10, 2, 4, '#efe8d2');
  p.rect(1, 12, 2, 1, '#c9c0a0');
  p.rect(18, 10, 5, 9, INK);
  p.rect(19, 11, 3, 7, '#f4f0e0');
  p.rect(19, 13, 3, 1, '#c9c0a0');
  p.rect(19, 16, 2, 1, '#c9c0a0');
  // swaying upper body
  p.offsetX = sway;
  p.rect(6, 12, 12, 12, INK);
  p.rect(7, 13, 10, 10, '#e9e1c5');
  p.rect(7, 19, 10, 4, '#d8d1b3');
  p.rect(8, 15, 8, 1, '#c9c0a0');
  p.rect(8, 18, 8, 1, '#c9c0a0');
  // collar and tie
  p.rect(8, 10, 8, 2, INK);
  p.rect(8, 10, 3, 2, '#f4f0e0');
  p.rect(13, 10, 3, 2, '#f4f0e0');
  p.rect(10, 11, 3, 7, INK);
  p.rect(11, 12, 1, 5, '#a4444f');
  p.rect(10, 11, 3, 1, '#c05a66');
  // folded paper head
  p.rect(10, 0, 4, 3, INK);
  p.rect(11, 1, 2, 2, '#f4f0e0');
  p.rect(7, 2, 10, 8, INK);
  p.rect(8, 3, 8, 6, '#f4f0e0');
  p.rect(8, 3, 8, 1, '#d8d1b3');
  p.rect(11, 3, 1, 6, '#d8d1b3');
  p.rect(13, 3, 3, 2, '#e9e1c5');
  p.rect(14, 5, 2, 1, '#d8d1b3');
  // round glasses
  p.circle(9, 6, 2, INK);
  p.circle(9, 6, 1, '#dff6ff');
  p.circle(14, 6, 2, INK);
  p.circle(14, 6, 1, '#dff6ff');
  p.rect(10, 6, 4, 1, INK);
  // stamping arm
  p.rect(16, 13, 5, 3, INK);
  p.rect(17, 14, 4, 1, '#d8d1b3');
  p.rect(19, 14, 2, 2, '#f4f0e0');
  const sy = stamp ? 1 : 0;
  p.rect(21, 8 + sy, 2, 6, INK);
  p.rect(21, 9 + sy, 1, 4, '#d9a441');
  p.rect(19, 14 + sy, 4, 3, INK);
  p.rect(20, 15 + sy, 2, 1, '#c8404a');
  p.offsetX = 0;
}

function drawTruck(p, t, phase) {
  const roll = Math.floor((t * 10 + phase) % 4);
  const puff = keyframe(t, phase, 6);
  // exhaust pipe and puffs
  p.rect(0, 10, 2, 5, '#57606e');
  p.circle(2, puff ? 6 : 8, puff ? 2 : 1, '#c9d2d8');
  p.rect(0, puff ? 3 : 5, 2, 2, '#aab6bd');
  // cargo bed frame with slats
  p.rect(1, 7, 28, 11, INK);
  p.rect(2, 8, 26, 8, '#8a6a38');
  p.rect(2, 10, 26, 1, '#c49b58');
  p.rect(2, 14, 26, 1, '#c49b58');
  p.rect(1, 8, 2, 9, '#c49b58');
  // three crates in the bed
  p.rect(4, 2, 8, 8, INK);
  p.rect(5, 3, 6, 6, '#a9764a');
  p.rect(5, 3, 6, 1, '#d9b36a');
  p.rect(7, 3, 1, 6, '#8a5c3a');
  p.rect(5, 6, 6, 1, '#8a5c3a');
  p.rect(13, 3, 8, 7, INK);
  p.rect(14, 4, 6, 5, '#d9b36a');
  p.rect(14, 4, 1, 5, '#a9764a');
  p.rect(14, 6, 6, 1, '#a9764a');
  p.rect(21, 1, 7, 9, INK);
  p.rect(22, 2, 5, 7, '#b98b4e');
  p.rect(22, 2, 5, 1, '#e5c98c');
  p.rect(22, 5, 5, 1, '#8a6a38');
  // ochre cab
  p.rect(28, 4, 13, 14, INK);
  p.rect(29, 5, 11, 12, '#c49b58');
  p.rect(29, 5, 11, 1, '#e5c98c');
  p.rect(29, 7, 2, 9, '#8a6a38');
  // windshield
  p.rect(31, 7, 7, 5, INK);
  p.rect(32, 8, 5, 3, '#9fd8d4');
  p.rect(32, 8, 2, 1, '#d8f4f0');
  // door and handle
  p.rect(35, 12, 1, 5, '#8a6a38');
  p.rect(33, 13, 2, 1, '#e5c98c');
  // grille and brass headlight
  p.rect(40, 9, 4, 8, INK);
  p.rect(41, 10, 2, 6, '#3d434f');
  p.rect(41, 11, 2, 1, '#8a6a38');
  p.rect(41, 13, 2, 1, '#8a6a38');
  p.rect(40, 7, 4, 3, INK);
  p.rect(41, 8, 2, 1, '#ffe27a');
  p.rect(42, 8, 1, 1, '#fff6cc');
  // rotating wheels
  const spoke = [[0, -2], [2, 0], [0, 2], [-2, 0]][roll];
  for (const [cx, cy] of [[12, 20], [37, 20]]) {
    p.circle(cx, cy, 3, INK);
    p.circle(cx, cy, 2, '#3c4654');
    p.rect(cx - 1, cy - 1, 2, 2, '#9aa7b2');
    p.rect(cx + spoke[0], cy + spoke[1], 1, 1, '#e5c98c');
  }
  // mudguards arching over the wheels
  p.rect(6, 16, 11, 3, INK);
  p.rect(7, 16, 9, 2, '#8a6a38');
  p.rect(32, 16, 11, 3, INK);
  p.rect(33, 16, 9, 2, '#8a6a38');
}

const ART = {
  patrol: { width: 22, height: 26, hitboxWidth: 14, hitboxHeight: 16, anchor: 'bottom', motif: 'lantern-watchman', draw: drawPatrol },
  charger: { width: 24, height: 24, hitboxWidth: 14, hitboxHeight: 16, anchor: 'bottom', motif: 'dispatch-runner', draw: drawCharger },
  flyer: { width: 32, height: 20, hitboxWidth: 16, hitboxHeight: 12, anchor: 'center', motif: 'clockwork-bird', draw: drawFlyer },
  sniper: { width: 24, height: 28, hitboxWidth: 14, hitboxHeight: 16, anchor: 'bottom', motif: 'rooftop-marksman', draw: drawSniper },
  hopper: { width: 22, height: 24, hitboxWidth: 14, hitboxHeight: 16, anchor: 'bottom', motif: 'spring-archivist', draw: drawHopper },
  turret: { width: 26, height: 24, hitboxWidth: 14, hitboxHeight: 16, anchor: 'bottom', motif: 'stamp-cannon', draw: drawTurret },
  shield: { width: 28, height: 26, hitboxWidth: 14, hitboxHeight: 16, anchor: 'bottom', motif: 'cabinet-shield', draw: drawShield },
  mutant: { width: 26, height: 24, hitboxWidth: 14, hitboxHeight: 16, anchor: 'bottom', motif: 'paperclip-mutant', draw: drawMutant },
  paperwork: { width: 24, height: 28, hitboxWidth: 14, hitboxHeight: 16, anchor: 'bottom', motif: 'paper-clerk', draw: drawPaperwork },
  truck: { width: 44, height: 24, hitboxWidth: 24, hitboxHeight: 12, anchor: 'bottom', motif: 'cargo-truck', draw: drawTruck },
};

const rosterIds = new Set(ENEMY_TYPES.map((type) => type.id));
export const ENEMY_ART = Object.freeze(Object.fromEntries(
  Object.entries(ART)
    .filter(([id]) => rosterIds.has(id))
    .map(([id, art]) => [id, Object.freeze(art)]),
));
export const ENEMY_ART_IDS = Object.freeze(Object.keys(ENEMY_ART));

export function getEnemyArt(typeId) {
  return ENEMY_ART[typeId] || null;
}

export function computeEnemyArtLayout(enemy, art, x, y) {
  const enemyW = Number.isFinite(enemy.w) ? enemy.w : art.hitboxWidth;
  const enemyH = Number.isFinite(enemy.h) ? enemy.h : art.hitboxHeight;
  const scale = clamp(Math.min(enemyW / art.hitboxWidth, enemyH / art.hitboxHeight), 0.35, 1);
  const spriteW = Math.max(1, Math.round(art.width * scale));
  const spriteH = Math.max(1, Math.round(art.height * scale));
  const left = Math.round(x + (enemyW - spriteW) / 2);
  const top = art.anchor === 'center'
    ? Math.round(y + (enemyH - spriteH) / 2)
    : Math.round(y + enemyH - spriteH);
  return {
    left,
    top,
    scale,
    spriteW,
    spriteH,
    facing: enemy.facing >= 0 ? 1 : -1,
  };
}

function createPainter(ctx, layout, boxWidth) {
  const { left, top, scale, facing } = layout;
  const paint = {
    offsetX: 0,
    offsetY: 0,
    rect(lx, ly, w, h, color) {
      const px = lx + paint.offsetX;
      const py = ly + paint.offsetY;
      const x = facing > 0
        ? left + Math.round(px * scale)
        : left + Math.round((boxWidth - px - w) * scale);
      const y = top + Math.round(py * scale);
      const rw = Math.max(1, Math.round(w * scale));
      const rh = Math.max(1, Math.round(h * scale));
      ctx.fillStyle = color;
      ctx.fillRect(x, y, rw, rh);
    },
    circle(cx, cy, radius, color) {
      const r = Math.max(0, Math.round(radius));
      for (let dy = -r; dy <= r; dy++) {
        const span = Math.floor(Math.sqrt(r * r - dy * dy));
        paint.rect(cx - span, cy + dy, span * 2 + 1, 1, color);
      }
    },
  };
  return paint;
}

export function drawEnemyArtwork(ctx, enemy, x, y, t = 0) {
  if (!enemy) return false;
  const art = getEnemyArt(enemy.typeId);
  if (!art) return false;
  const layout = computeEnemyArtLayout(enemy, art, x, y);
  const paint = createPainter(ctx, layout, art.width);
  art.draw(paint, t, enemy.phase || 0);
  return true;
}
