import { FLOOR_Y, CEILING_Y, getObstacleRect } from './levels.js';
import { playDash, playTeleport, playBlocked } from './audio.js';

export function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function getTeleportTarget(player, obstacles) {
  const surface = player.surface === 'floor' ? 'ceiling' : 'floor';
  const y = surface === 'floor' ? FLOOR_Y - player.h : CEILING_Y;
  const inBounds = y >= CEILING_Y && y + player.h <= FLOOR_Y;
  const candidate = { x: player.x + 2, y, w: player.w - 4, h: player.h };
  const blocked = obstacles.some((obs) => rectsOverlap(candidate, getObstacleRect(obs)));

  return { valid: inBounds && !blocked, surface, y };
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
    blockedEffect: null,
  };
}

export function updatePlayer(player, dt, actions, obstacles) {
  // Cooldowns
  if (player.teleportCooldown > 0) player.teleportCooldown = Math.max(0, player.teleportCooldown - dt);
  if (player.teleportEffect) {
    player.teleportEffect.timer -= dt;
    if (player.teleportEffect.timer <= 0) player.teleportEffect = null;
  }
  if (player.blockedEffect) {
    player.blockedEffect.timer -= dt;
    if (player.blockedEffect.timer <= 0) player.blockedEffect = null;
  }

  // Hold-to-Dash (ShiftLeft / ShiftRight)
  const wasDashing = player.dashTimer > 0;
  player.dashTimer = actions.dash ? 1 : 0;
  if (!wasDashing && actions.dash) {
    playDash();
  }

  // Wall-to-wall Teleport (E)
  if (actions.teleport) {
    if (player.teleportCooldown <= 0) {
      const target = getTeleportTarget(player, obstacles);
      if (target.valid) {
        const fromY = player.y + player.h / 2;
        player.surface = target.surface;
        player.y = target.y;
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
      } else {
        player.blockedEffect = {
          x: player.x + player.w / 2,
          y: target.y + player.h / 2,
          timer: 0.18,
        };
        playBlocked();
      }
    } else {
      player.blockedEffect = {
        x: player.x + player.w / 2,
        y: player.y + player.h / 2,
        timer: 0.14,
      };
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

  // Keep attached to surface (zero vertical drift when grounded)
  if (!player.grounded) {
    const gravity = 1650;
    player.vy += (player.surface === 'floor' ? gravity : -gravity) * dt;
    player.y += player.vy * dt;
  }

  // Surface boundary clamping & contact detection
  clampToSurface(player);
}

function clampToSurface(player) {
  const minY = CEILING_Y;
  const maxY = FLOOR_Y - player.h;

  if (player.surface === 'floor' && player.y >= maxY) {
    player.y = maxY;
    player.vy = 0;
    player.grounded = true;
  } else if (player.surface === 'ceiling' && player.y <= minY) {
    player.y = minY;
    player.vy = 0;
    player.grounded = true;
  } else {
    player.y = Math.max(minY, Math.min(maxY, player.y));
    player.grounded = false;
  }
}
