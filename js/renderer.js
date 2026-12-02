import { FLOOR_Y, CEILING_Y, getObstacleRect } from './levels.js';

export function renderGame(ctx, canvas, state) {
  const { player, level, cameraX } = state;

  // Background
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle scrolling grid lines
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1;
  const gridOffset = -(cameraX % 80);
  for (let gx = gridOffset; gx < canvas.width; gx += 80) {
    ctx.beginPath();
    ctx.moveTo(gx, CEILING_Y);
    ctx.lineTo(gx, FLOOR_Y);
    ctx.stroke();
  }

  // Ceiling & Floor
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, canvas.width, CEILING_Y);
  ctx.fillRect(0, FLOOR_Y, canvas.width, canvas.height - FLOOR_Y);

  ctx.fillStyle = '#334155';
  ctx.fillRect(0, CEILING_Y - 4, canvas.width, 4);
  ctx.fillRect(0, FLOOR_Y, canvas.width, 4);

  // Obstacles
  level.obstacles.forEach((obs) => {
    const r = getObstacleRect(obs);
    const sx = r.x - cameraX;
    if (sx + r.w < -20 || sx > canvas.width + 20) return;

    ctx.fillStyle = '#ef4444';
    ctx.fillRect(sx, r.y, r.w, r.h);
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx, r.y, r.w, r.h);
  });

  // Goal gate
  const goalScreenX = level.goalX - cameraX;
  ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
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
  ctx.fillStyle = player.dashTimer > 0 ? '#38bdf8' : '#5eead4';
  ctx.fillRect(px, player.y, player.w, player.h);

  // Ninja headband & eye indicator
  const eyeY = player.surface === 'floor' ? player.y + 10 : player.y + player.h - 16;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 4, eyeY, player.w - 8, 6);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + player.w - 11, eyeY + 1, 5, 4);
}
