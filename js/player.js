import { FLOOR_Y, CEILING_Y, getObstacleRect } from './levels.js';
import { playDash, playTeleport } from './audio.js';

export function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function createPlayer(speed) {
  const h = 44;
  return {
    x: 100,
    y: FLOOR_Y - h,
    w: 34,
    h,
    vy: 0,
    baseSpeed: speed,
    currentSpeed: speed,
    surface: 'floor',
    grounded: true,
    dashTimer: 0,
    dashCooldown: 0,
    teleportCooldown: 0,
    teleportEffect: null,
  };
}

export function updatePlayer(player, dt, actions, obstacles) {
  // Cooldowns
  if (player.teleportCooldown > 0) player.teleportCooldown = Math.max(0, player.teleportCooldown - dt);
  if (player.teleportEffect) {
    player.teleportEffect.timer -= dt;
    if (player.teleportEffect.timer <= 0) player.teleportEffect = null;
  }

  // Hold-to-Dash (ShiftLeft / ShiftRight)
  const wasDashing = player.dashTimer > 0;
  player.dashTimer = actions.dash ? 1 : 0;
  if (!wasDashing && actions.dash) {
    playDash();
  }

  // Wall-to-wall Teleport (E)
  if (actions.teleport && player.teleportCooldown <= 0) {
    const nextSurface = player.surface === 'floor' ? 'ceiling' : 'floor';
    const nextY = nextSurface === 'floor' ? FLOOR_Y - player.h : CEILING_Y;
    const candidate = { x: player.x, y: nextY, w: player.w, h: player.h };

    const inBounds = nextY >= CEILING_Y && nextY + player.h <= FLOOR_Y;
    const blocked = obstacles.some((obs) => rectsOverlap(candidate, getObstacleRect(obs)));

    if (inBounds && !blocked) {
      const fromY = player.y + player.h / 2;
      player.surface = nextSurface;
      player.y = nextY;
      player.vy = 0;
      player.grounded = true;
      player.teleportCooldown = 0.28;
      player.teleportEffect = {
        x: player.x + player.w / 2,
        fromY,
        toY: player.y + player.h / 2,
        timer: 0.22,
      };
      playTeleport();
    }
  }

  // Automatic forward running with smooth post-dash speed restoration
  const targetSpeed = player.dashTimer > 0 ? player.baseSpeed * 1.85 : player.baseSpeed;
  if (player.dashTimer > 0) {
    player.currentSpeed = targetSpeed;
  } else {
    player.currentSpeed += (targetSpeed - player.currentSpeed) * Math.min(1, dt * 14);
  }
  player.x += player.currentSpeed * dt;

  // Gravity toward current surface
  const gravity = 1650;
  player.vy += (player.surface === 'floor' ? gravity : -gravity) * dt;
  player.y += player.vy * dt;

  // Surface attachment
  if (player.surface === 'floor' && player.y >= FLOOR_Y - player.h) {
    player.y = FLOOR_Y - player.h;
    player.vy = 0;
    player.grounded = true;
  } else if (player.surface === 'ceiling' && player.y <= CEILING_Y) {
    player.y = CEILING_Y;
    player.vy = 0;
    player.grounded = true;
  }
}
