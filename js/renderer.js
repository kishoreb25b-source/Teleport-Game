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
  const { player, level, obstacles, cameraX, scareEffect } = state;

  ctx.save();
  if (scareEffect) {
    const shakeX = (Math.random() - 0.5) * 10;
    const shakeY = (Math.random() - 0.5) * 10;
    ctx.translate(shakeX, shakeY);
  }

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

  // Obstacles (barrier, spike, drone + dynamic warning)
  (obstacles || level.obstacles).forEach((obs) => {
    const r = getObstacleRect(obs);
    const sx = r.x - cameraX;
    if (sx + r.w < -20 || sx > canvas.width + 20) return;

    if (obs.state === 'warning' || obs.state === 'moving') {
      ctx.save();
      ctx.strokeStyle = obs.state === 'warning' ? '#facc15' : '#fb923c';
      ctx.lineWidth = 3;
      ctx.strokeRect(sx - 4, r.y - 4, r.w + 8, r.h + 8);
      ctx.restore();
    }

    if (obs.type === 'spike') {
      ctx.fillStyle = '#a855f7';
      ctx.strokeStyle = '#f3e8ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (obs.surface === 'floor') {
        ctx.moveTo(sx, r.y + r.h);
        ctx.lineTo(sx + r.w / 2, r.y);
        ctx.lineTo(sx + r.w, r.y + r.h);
      } else {
        ctx.moveTo(sx, r.y);
        ctx.lineTo(sx + r.w / 2, r.y + r.h);
        ctx.lineTo(sx + r.w, r.y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (obs.type === 'drone') {
      ctx.fillStyle = '#3b0764';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2.5;
      ctx.fillRect(sx, r.y + 8, r.w, r.h - 16);
      ctx.strokeRect(sx, r.y + 8, r.w, r.h - 16);
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(sx + r.w / 2, r.y + r.h / 2, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#450a0a';
      ctx.fillRect(sx, r.y, r.w, r.h);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(sx, r.y, r.w, r.h);

      ctx.fillStyle = '#fca5a5';
      ctx.fillRect(sx + r.w / 2 - 2, r.y + 6, 4, r.h - 12);
    }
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

  // Brief Jumpscare Flash & Creature Overlay
  if (scareEffect) {
    const alpha = Math.max(0, scareEffect.timer / 1.0);
    ctx.fillStyle = `rgba(239, 68, 68, ${alpha * 0.22})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha * 1.4);
    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f43f5e';
    if (scareEffect.variant === 'eye') {
      ctx.beginPath();
      ctx.arc(cx, cy - 8, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#090d16';
      ctx.fillRect(cx - 4, cy - 24, 8, 32);
    } else {
      ctx.beginPath();
      ctx.arc(cx - 24, cy - 16, 10, 0, Math.PI * 2);
      ctx.arc(cx + 24, cy - 16, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 28, cy + 20);
      ctx.lineTo(cx - 14, cy + 34);
      ctx.lineTo(cx, cy + 18);
      ctx.lineTo(cx + 14, cy + 34);
      ctx.lineTo(cx + 28, cy + 20);
      ctx.stroke();
    }
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 18px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`TELEPORT! (E) - ${scareEffect.timer.toFixed(1)}s`, cx, cy + 100);

    // Moving block jumpscare in Levels 4-5
    if (scareEffect.moving) {
      const progress = 1 - alpha;
      const blockX = canvas.width - progress * (canvas.width - 140);
      const blockY = scareEffect.startSurface === 'floor' ? FLOOR_Y - 56 : CEILING_Y;
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 3;
      ctx.fillRect(blockX, blockY, 52, 56);
      ctx.strokeRect(blockX, blockY, 52, 56);
    }
    ctx.restore();
  }

  ctx.restore();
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
