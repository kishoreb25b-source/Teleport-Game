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

  // Obstacles (futuristic neon energy barriers)
  level.obstacles.forEach((obs) => {
    const r = getObstacleRect(obs);
    const sx = r.x - cameraX;
    if (sx + r.w < -20 || sx > canvas.width + 20) return;

    ctx.fillStyle = '#450a0a';
    ctx.fillRect(sx, r.y, r.w, r.h);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(sx, r.y, r.w, r.h);

    ctx.fillStyle = '#fca5a5';
    ctx.fillRect(sx + r.w / 2 - 2, r.y + 6, 4, r.h - 12);
  });

  // Goal gate
  const goalScreenX = level.goalX - cameraX;
  ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
  ctx.fillRect(goalScreenX, CEILING_Y, 44, FLOOR_Y - CEILING_Y);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2;
  ctx.strokeRect(goalScreenX, CEILING_Y, 44, FLOOR_Y - CEILING_Y);

  // Teleport visual effect (beam + departure & arrival rings)
  if (player.teleportEffect) {
    const fx = player.teleportEffect;
    const sx = fx.x - cameraX;
    const progress = 1 - Math.max(0, fx.timer / 0.22);
    const alpha = Math.max(0, fx.timer / 0.22);

    ctx.save();
    // Purple outer beam + cyan core
    ctx.strokeStyle = `rgba(168, 85, 247, ${alpha * 0.65})`;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(sx, fx.fromY);
    ctx.lineTo(sx, fx.toY);
    ctx.stroke();

    ctx.strokeStyle = `rgba(94, 234, 212, ${alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx, fx.fromY);
    ctx.lineTo(sx, fx.toY);
    ctx.stroke();

    // Departure ring (purple)
    ctx.strokeStyle = `rgba(192, 132, 252, ${alpha})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(sx, fx.fromY, 10 + progress * 22, 0, Math.PI * 2);
    ctx.stroke();

    // Arrival ring (cyan)
    ctx.strokeStyle = `rgba(94, 234, 212, ${alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx, fx.toY, 26 - progress * 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Blocked / unavailable teleport feedback
  if (player.blockedEffect) {
    const fx = player.blockedEffect;
    const sx = fx.x - cameraX;
    const alpha = Math.max(0, fx.timer / 0.18);
    ctx.save();
    ctx.strokeStyle = `rgba(248, 113, 113, ${alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx, fx.y, 16, 0, Math.PI * 2);
    ctx.moveTo(sx - 7, fx.y - 7);
    ctx.lineTo(sx + 7, fx.y + 7);
    ctx.moveTo(sx + 7, fx.y - 7);
    ctx.lineTo(sx - 7, fx.y + 7);
    ctx.stroke();
    ctx.restore();
  }

  // Futuristic Runner character
  const px = player.x - cameraX;
  if (player.teleportEffect) {
    const alpha = Math.max(0, player.teleportEffect.timer / 0.22);
    ctx.save();
    ctx.strokeStyle = `rgba(168, 85, 247, ${alpha * 0.85})`;
    ctx.fillStyle = `rgba(94, 234, 212, ${alpha * 0.28})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px + player.w / 2, player.y + player.h / 2, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  if (player.dashTimer > 0) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.fillRect(px - 22, player.y + 4, player.w, player.h - 8);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.fillRect(px - 40, player.y + 8, player.w, player.h - 16);
  }
  drawRunner(ctx, px, player);
}

function drawRunner(ctx, px, player) {
  const cx = px + player.w / 2;
  const cy = player.y + player.h / 2;
  const stride = Math.sin(player.x * 0.08);
  const legSwing = stride * 6;
  const armSwing = -stride * 5;
  const accent = player.dashTimer > 0 ? '#38bdf8' : '#5eead4';

  ctx.save();
  ctx.translate(cx, cy);
  if (player.surface === 'ceiling') {
    ctx.scale(1, -1);
  }

  // Back arm
  ctx.strokeStyle = '#4f46e5';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(-4 - armSwing, 6);
  ctx.stroke();

  // Legs
  ctx.strokeStyle = '#312e81';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-2, 8);
  ctx.lineTo(-4 + legSwing, 20);
  ctx.moveTo(2, 8);
  ctx.lineTo(4 - legSwing, 20);
  ctx.stroke();

  // Cyan boot accents
  ctx.fillStyle = accent;
  ctx.fillRect(-6 + legSwing, 18, 6, 4);
  ctx.fillRect(2 - legSwing, 18, 6, 4);

  // Sci-fi torso
  ctx.fillStyle = '#1e1b4b';
  ctx.strokeStyle = '#6366f1';
  ctx.lineWidth = 1.5;
  ctx.fillRect(-8, -7, 16, 16);
  ctx.strokeRect(-8, -7, 16, 16);

  // Glowing chest stripe
  ctx.fillStyle = accent;
  ctx.fillRect(-3, -3, 6, 8);

  // Front arm
  ctx.strokeStyle = '#818cf8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(2, -4);
  ctx.lineTo(5 + armSwing, 6);
  ctx.stroke();

  // Helmet
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#818cf8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -14, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing visor
  ctx.fillStyle = accent;
  ctx.fillRect(0, -17, 8, 5);

  ctx.restore();
}
