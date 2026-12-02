import { FLOOR_Y, CEILING_Y, getObstacleRect } from './levels.js';

const STARS = Array.from({ length: 45 }, (_, i) => ({
  x: (i * 173) % 960,
  y: CEILING_Y + 12 + ((i * 89) % (FLOOR_Y - CEILING_Y - 24)),
  r: (i % 3 === 0) ? 2 : 1.2,
  speed: (i % 2 === 0) ? 0.15 : 0.35,
}));

const PLANETS = [
  { x: 240, y: 185, r: 42, color: 'rgba(139, 92, 246, 0.28)', speed: 0.08 },
  { x: 720, y: 310, r: 58, color: 'rgba(14, 165, 233, 0.22)', speed: 0.12 },
];

export function renderGame(ctx, canvas, state) {
  const { player, level, cameraX } = state;

  // Dark blue/purple space background
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, '#090d24');
  bg.addColorStop(0.5, '#131636');
  bg.addColorStop(1, '#070b14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Distant planets (parallax)
  PLANETS.forEach((p) => {
    const px = ((p.x - cameraX * p.speed) % (canvas.width + 160) + (canvas.width + 160)) % (canvas.width + 160) - 80;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(px, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Parallax stars
  ctx.fillStyle = '#e2e8f0';
  STARS.forEach((s) => {
    const sx = ((s.x - cameraX * s.speed) % canvas.width + canvas.width) % canvas.width;
    ctx.beginPath();
    ctx.arc(sx, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Ceiling & Floor surfaces
  ctx.fillStyle = '#17203a';
  ctx.fillRect(0, 0, canvas.width, CEILING_Y);
  ctx.fillRect(0, FLOOR_Y, canvas.width, canvas.height - FLOOR_Y);

  // Glowing neon edge trims
  ctx.fillStyle = '#6366f1';
  ctx.fillRect(0, CEILING_Y - 4, canvas.width, 4);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, FLOOR_Y, canvas.width, 4);

  // Obstacles
  level.obstacles.forEach((obs) => {
    const r = getObstacleRect(obs);
    const sx = r.x - cameraX;
    if (sx + r.w < -20 || sx > canvas.width + 20) return;

    ctx.fillStyle = '#ef4444';
    ctx.fillRect(sx, r.y, r.w, r.h);
    ctx.strokeStyle = '#fecaca';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx, r.y, r.w, r.h);
  });

  // Goal gate
  const goalScreenX = level.goalX - cameraX;
  ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
  ctx.fillRect(goalScreenX, CEILING_Y, 44, FLOOR_Y - CEILING_Y);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2;
  ctx.strokeRect(goalScreenX, CEILING_Y, 44, FLOOR_Y - CEILING_Y);

  // Teleport visual effect
  if (player.teleportEffect) {
    const fx = player.teleportEffect;
    const sx = fx.x - cameraX;
    const alpha = Math.max(0, fx.timer / 0.22);
    ctx.strokeStyle = `rgba(94, 234, 212, ${alpha})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx, fx.fromY);
    ctx.lineTo(sx, fx.toY);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sx, fx.toY, 24 * (1 - alpha) + 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Ninja player
  const px = player.x - cameraX;
  if (player.dashTimer > 0) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.fillRect(px - 22, player.y + 4, player.w, player.h - 8);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.fillRect(px - 40, player.y + 8, player.w, player.h - 16);
  }
  ctx.fillStyle = player.dashTimer > 0 ? '#38bdf8' : '#5eead4';
  ctx.fillRect(px, player.y, player.w, player.h);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px, player.y, player.w, player.h);

  // Ninja headband & eye indicator
  const eyeY = player.surface === 'floor' ? player.y + 10 : player.y + player.h - 16;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 4, eyeY, player.w - 8, 6);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + player.w - 11, eyeY + 1, 5, 4);
}
