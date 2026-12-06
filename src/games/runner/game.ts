import type { CharacterId, RunnerState, ThreadPoint } from './types';

const W = 960;
const H = 540;
const CREAM = '#f6f3ec';
const RED = '#c1272d';
const characters: CharacterId[] = ['stella', 'milena', 'andrej'];
const characterNames = ['Stella', 'Milena', 'Andrej'];
const characterCrops: Record<CharacterId, [number, number, number, number]> = {
  stella: [979, 373, 888, 1269],
  milena: [905, 241, 994, 1478],
  andrej: [844, 225, 850, 1432],
};
const planeCrop: [number, number, number, number] = [574, 296, 1333, 624];

export function startSelection(s: RunnerState): void { s.screen = 'select'; }

export function confirmSelection(s: RunnerState): void {
  s.character = characters[s.selected];
  s.screen = 'playing';
  s.playerY = 0;
  s.playerVY = 0;
  s.score = 0;
  s.speed = 1;
  s.obstacles.length = 0;
  s.spawnIn = 1.15;
  s.threads.forEach((p) => { p.x = 0; p.y = 0; p.vx = 0; p.vy = 0; });
}

export function returnToSelection(s: RunnerState): void {
  s.selected = characters.indexOf(s.character);
  s.screen = 'select';
}

export function jump(s: RunnerState): void {
  if (s.screen !== 'playing' || s.playerY < -1) return;
  s.playerVY = -720;
}

export function step(s: RunnerState, dt: number): void {
  s.worldTime += dt;
  if (s.screen !== 'playing') return;

  s.speed = Math.min(1.6, 1 + Math.floor(s.score / 12) * 0.1);
  s.playerVY += 1450 * dt;
  s.playerY += s.playerVY * dt;
  if (s.playerY > 0) { s.playerY = 0; s.playerVY = 0; }

  s.spawnIn -= dt;
  if (s.spawnIn <= 0) {
    const type = Math.random() < 0.32 ? 'plane' : 'building';
    const width = type === 'plane' ? 76 + Math.random() * 22 : 56 + Math.random() * 18;
    const height = type === 'plane' ? width * 624 / 1333 : 58 + Math.random() * 48;
    s.obstacles.push({ type, x: W + 20, width, height, rotation: (Math.random() - 0.5) * 0.055, passed: false });
    s.spawnIn = 1.72 / s.speed + Math.random() * 0.28;
  }

  for (let i = s.obstacles.length - 1; i >= 0; i -= 1) {
    const obstacle = s.obstacles[i];
    obstacle.x -= 310 * s.speed * (obstacle.type === 'plane' ? 1.12 : 1) * dt;
    const playerX = 220;
    const ground = 432;
    const obstacleLift = obstacle.type === 'plane' ? planeLift(s, obstacle) : 0;
    const obstacleBottom = ground - obstacleLift;
    const obstacleTop = obstacleBottom - obstacle.height;
    const playerTop = ground + s.playerY - 116;
    const playerBottom = ground + s.playerY;
    if (obstacle.x < playerX + 38 && obstacle.x + obstacle.width > playerX - 30
      && playerBottom > obstacleTop + 6 && playerTop < obstacleBottom - 6) {
      s.screen = 'over';
      s.best = Math.max(s.best, s.score);
      saveBest(s.best);
    }
    if (!obstacle.passed && obstacle.x + obstacle.width < playerX) {
      obstacle.passed = true;
      s.score += 1;
      if (s.score > s.best) { s.best = s.score; saveBest(s.best); }
    }
    if (obstacle.x + obstacle.width < -20) s.obstacles.splice(i, 1);
  }

  const headX = 220;
  const headY = 393 + s.playerY;
  const targetOffsets = [[-11, -23], [11, -23], [-23, 19], [23, 19]];
  for (let i = 0; i < 4; i += 1) {
    const p = s.threads[i];
    const targetX = headX + targetOffsets[i][0];
    const targetY = headY + targetOffsets[i][1];
    const anchorX = i < 2 ? 330 : 670;
    const anchorY = 84 + (i % 2) * 4;
    const dx = targetX - anchorX;
    const dy = targetY - anchorY;
    const length = Math.max(1, Math.hypot(dx, dy));
    const rest = 216;
    const stretch = Math.max(0, length - rest);
    const force = stretch * 22;
    p.vx += (dx / length * force - p.vx * 8) * dt;
    p.vy += (dy / length * force - p.vy * 8) * dt;
    p.x = anchorX + (p.x + p.vx * dt - anchorX) * 0.985;
    p.y = anchorY + (p.y + p.vy * dt - anchorY) * 0.985;
  }
}

export function draw(s: RunnerState): void {
  const c = s.ctx;
  c.clearRect(0, 0, W, H);
  const bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#211936'); bg.addColorStop(0.52, '#30284b'); bg.addColorStop(1, '#171729');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);

  // Quiet galaxy glows and fine stars.
  c.globalAlpha = 0.2;
  c.fillStyle = '#8274ad'; c.beginPath(); c.ellipse(480, 230, 420, 105, -0.2, 0, Math.PI * 2); c.fill();
  c.globalAlpha = 1;
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 137 + Math.floor(s.worldTime * 2) * (i % 3 + 1)) % W;
    const y = 35 + (i * 79) % 315;
    c.fillStyle = i % 4 === 0 ? '#eab9d4' : '#c9c5ec'; c.globalAlpha = 0.38 + (i % 3) * 0.15;
    c.fillRect(x, y, i % 5 === 0 ? 2 : 1.3, i % 5 === 0 ? 2 : 1.3);
  }
  c.globalAlpha = 1;

  drawClouds(s);
  drawStars(s);
  c.fillStyle = '#10101b'; c.fillRect(0, 432, W, 108);
  c.fillStyle = 'rgba(246,243,236,.2)'; c.fillRect(0, 432, W, 2);

  if (s.screen === 'loading') drawCentered(s, 'Preparing the galaxy…', '');
  if (s.screen === 'start') drawCentered(s, 'ENDLESS RUNNER', 'Press Space / Tap to start');
  if (s.screen === 'select') drawSelection(s);
  if (s.screen === 'playing' || s.screen === 'over') {
    drawObstacles(s);
    drawHandsAndThreads(s);
    drawPlayer(s);
    drawHud(s);
    if (s.screen === 'over') drawGameOver(s);
  }
}

function drawGameOver(s: RunnerState): void {
  const c = s.ctx;
  c.fillStyle = 'rgba(0,0,0,.62)'; c.fillRect(0, 0, W, H);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = CREAM;
  c.font = `bold 36px ${s.fontFamily}`; c.fillText('RUN OVER', W / 2, 190);
  c.font = `20px ${s.fontFamily}`; c.fillText(`SCORE  ${s.score}     BEST  ${s.best}`, W / 2, 236);

  c.lineWidth = 2; c.strokeStyle = CREAM; c.fillStyle = 'rgba(246,243,236,.12)';
  c.fillRect(142, 284, 300, 86); c.strokeRect(142, 284, 300, 86);
  c.fillRect(518, 284, 300, 86); c.strokeRect(518, 284, 300, 86);
  c.fillStyle = CREAM; c.font = `bold 18px ${s.fontFamily}`;
  c.fillText('RESTART', 292, 313);
  c.font = `16px ${s.fontFamily}`; c.fillText('Space / Tap left', 292, 342);
  c.font = `bold 18px ${s.fontFamily}`; c.fillText('CHOOSE CHARACTER', 668, 313);
  c.font = `16px ${s.fontFamily}`; c.fillText('C / Tap right', 668, 342);
}

function drawCentered(s: RunnerState, title: string, sub: string): void {
  const c = s.ctx;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = CREAM; c.font = `bold 34px ${s.fontFamily}`;
  c.fillText(title, W / 2, 224);
  if (sub) { c.font = `18px ${s.fontFamily}`; c.fillText(sub, W / 2, 277); }
}

function drawSelection(s: RunnerState): void {
  const c = s.ctx;
  c.fillStyle = CREAM; c.textAlign = 'center'; c.font = `bold 28px ${s.fontFamily}`;
  c.fillText('Choose your character', W / 2, 104);
  for (let i = 0; i < 3; i += 1) {
    const x = 170 + i * 310;
    c.fillStyle = i === s.selected ? 'rgba(246,243,236,.19)' : 'rgba(246,243,236,.08)';
    c.strokeStyle = i === s.selected ? CREAM : 'rgba(246,243,236,.35)'; c.lineWidth = i === s.selected ? 3 : 1;
    c.fillRect(x - 110, 144, 220, 225); c.strokeRect(x - 110, 144, 220, 225);
    drawCharacterImage(s, characters[i], x, 265, 92, 122);
    c.fillStyle = CREAM; c.font = `18px ${s.fontFamily}`;
    c.fillText(characterNames[i], x, 346);
  }
  c.font = `16px ${s.fontFamily}`;
  c.fillText('Left / Right or Tap to highlight · Space / Tap to confirm', W / 2, 406);
}

function drawObstacles(s: RunnerState): void {
  const c = s.ctx;
  for (const o of s.obstacles) {
    const lift = o.type === 'plane' ? planeLift(s, o) : 0;
    c.save(); c.translate(o.x + o.width / 2, 432 - lift); c.rotate(o.rotation);
    if (o.type === 'plane') {
      c.save(); c.translate(4, 5); drawPaperPlaneShape(c, o.width, o.height, 'rgba(0,0,0,.4)'); c.restore();
      if (s.assets.plane) {
        c.drawImage(s.assets.plane, ...planeCrop, -o.width / 2, -o.height, o.width, o.height);
      } else {
        drawPaperPlaneShape(c, o.width, o.height, CREAM);
      }
    } else {
      c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(-o.width / 2 + 8, -o.height + 9, o.width, o.height);
      if (s.assets.building) {
      // Use one facade from the shared building strip as a repeatable paper obstacle.
        c.drawImage(s.assets.building, 0, 0, 220, 768, -o.width / 2, -o.height, o.width, o.height);
        c.fillStyle = 'rgba(246,243,236,.3)'; c.fillRect(-o.width / 2, -o.height, o.width, o.height);
      } else {
        c.fillStyle = CREAM; c.fillRect(-o.width / 2, -o.height, o.width, o.height);
        c.fillStyle = '#c9c3d8'; c.fillRect(-o.width / 2 + 12, -o.height + 18, o.width - 24, 8);
      }
    }
    c.restore();
  }
}

function planeLift(s: RunnerState, obstacle: { x: number }): number {
  return 44 + (s.reducedMotion ? 0 : Math.sin(s.worldTime * 2.4 + obstacle.x * 0.012) * 4);
}

function drawPaperPlaneShape(c: CanvasRenderingContext2D, width: number, height: number, color: string): void {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(-width / 2, -height * 0.55);
  c.lineTo(width / 2, -height);
  c.lineTo(width * 0.2, 0);
  c.lineTo(width * 0.04, -height * 0.36);
  c.lineTo(-width / 2, -height * 0.55);
  c.closePath();
  c.fill();
}

function drawHandsAndThreads(s: RunnerState): void {
  const c = s.ctx;
  const anchors = [[330, 84], [330, 88], [670, 84], [670, 88]];
  for (let i = 0; i < 4; i += 1) {
    const [ax, ay] = anchors[i]; const p = s.threads[i];
    c.strokeStyle = RED; c.lineWidth = 2.5; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo((ax + p.x) / 2 + (i < 2 ? -12 : 12), (ay + p.y) / 2, 220 + (i % 2 ? 23 : -23), 393 + s.playerY + (i < 2 ? -23 : 19)); c.stroke();
  }
  drawHand(c, 330, 57, -1); drawHand(c, 670, 57, 1);
}

function drawHand(c: CanvasRenderingContext2D, x: number, y: number, direction: number): void {
  c.save(); c.translate(x, y); c.scale(direction, 1); c.fillStyle = '#000';
  c.beginPath(); c.moveTo(-56, -42); c.lineTo(51, -42); c.lineTo(48, 6);
  c.quadraticCurveTo(45, 24, 33, 20); c.lineTo(28, 8); c.lineTo(23, 28);
  c.quadraticCurveTo(18, 40, 8, 31); c.lineTo(7, 7); c.lineTo(0, 35);
  c.quadraticCurveTo(-5, 48, -15, 35); c.lineTo(-15, 8); c.lineTo(-23, 30);
  c.quadraticCurveTo(-30, 41, -38, 29); c.lineTo(-37, 1); c.lineTo(-54, 7); c.closePath(); c.fill(); c.restore();
}

function drawPlayer(s: RunnerState): void {
  const y = 432 + s.playerY;
  cShadow(s.ctx);
  drawCharacterImage(s, s.character, 220, y - 38, 90, 116);
}

function cShadow(c: CanvasRenderingContext2D): void {
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(220, 430, 39, 7, 0, 0, Math.PI * 2); c.fill();
}

function drawCharacterImage(s: RunnerState, id: CharacterId, x: number, y: number, width: number, height: number): void {
  const img = s.assets[id];
  if (img) {
    const crop = characterCrops[id];
    const scale = Math.min(width / crop[2], height / crop[3]);
    const drawWidth = crop[2] * scale;
    const drawHeight = crop[3] * scale;
    s.ctx.drawImage(img, ...crop, x - drawWidth / 2, y - drawHeight / 2, drawWidth, drawHeight);
  } else {
    s.ctx.fillStyle = CREAM; s.ctx.fillRect(x - width * .28, y - height / 2, width * .56, height);
    s.ctx.fillStyle = '#e8c6dc'; s.ctx.fillRect(x - width * .4, y - height / 2 - 8, width * .8, 35);
  }
}

function drawHud(s: RunnerState): void {
  const c = s.ctx; c.fillStyle = CREAM; c.textAlign = 'left'; c.textBaseline = 'top';
  c.font = `18px ${s.fontFamily}`;
  c.fillText(`SCORE  ${s.score}`, 24, 22); c.fillText(`BEST  ${s.best}`, 24, 48);
}

function drawClouds(s: RunnerState): void {
  const c = s.ctx;
  const time = s.reducedMotion ? 0 : s.worldTime;
  for (let i = 0; i < 4; i += 1) {
    const x = (i * 290 - time * (11 + i * 3) + 1200) % 1120 - 80;
    const y = 105 + i % 2 * 115;
    if (s.assets.cloud) { c.globalAlpha = .45; c.drawImage(s.assets.cloud, x, y, 105, 63); c.globalAlpha = 1; }
    else {
      c.fillStyle = i % 2 ? 'rgba(227,177,211,.22)' : 'rgba(162,175,230,.24)';
      c.beginPath(); c.ellipse(x + 42, y + 21, 48, 12, 0, 0, Math.PI * 2); c.fill();
    }
  }
}

function drawStars(s: RunnerState): void {
  const c = s.ctx;
  const time = s.reducedMotion ? 0 : s.worldTime;
  for (let i = 0; i < 3; i += 1) {
    const travel = (time * (25 + i * 9) + i * 340) % 1150;
    const x = W - travel; const y = 76 + i * 83;
    c.strokeStyle = 'rgba(246,243,236,.32)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 14, y + 4); c.lineTo(x + 37, y - 3); c.stroke();
    if (s.assets.star) c.drawImage(s.assets.star, x, y - 8, 18, 18);
    else { c.fillStyle = CREAM; c.beginPath(); c.arc(x + 8, y, 3, 0, Math.PI * 2); c.fill(); }
  }
}

function saveBest(value: number): void {
  try { localStorage.setItem('ts:runner:best', String(value)); } catch { /* storage may be disabled */ }
}

export function readBest(): number {
  try { return Number(localStorage.getItem('ts:runner:best')) || 0; } catch { return 0; }
}

export function changeSelection(s: RunnerState, direction: number): void {
  s.selected = (s.selected + direction + characters.length) % characters.length;
}

export function chooseAt(s: RunnerState, x: number): void {
  const index = Math.max(0, Math.min(2, Math.floor((x / W) * 3)));
  if (index === s.selected) confirmSelection(s); else s.selected = index;
}

export function createThreads(): ThreadPoint[] {
  return Array.from({ length: 4 }, () => ({ x: 330, y: 84, vx: 0, vy: 0 }));
}
