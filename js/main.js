import { LEVELS, getObstacleRect, initLevelObstacles, updateDynamicObstacles, setPlayerProgressKey, loadProgress, markLevelCompleted, getBestScore, updateBestScore } from './levels.js';
import { createPlayer, updatePlayer, rectsOverlap } from './player.js';
import { initInput, consumePress, isHeld, clearInput } from './input.js';
import { initAudio, setMuted, isMuted, startAmbience, stopAmbience, playHit, playGameOver, playWin, playMenuClick, playJumpscare } from './audio.js';
import { renderGame } from './renderer.js';

const PROFILE_KEY = 'teleport_dash_player_name';
const JUMPSCARE_KEY = 'teleport_dash_jumpscares';

const screens = {
  profile: document.getElementById('screen-profile'),
  menu: document.getElementById('screen-menu'),
  settings: document.getElementById('screen-settings'),
  difficulty: document.getElementById('screen-difficulty'),
  levels: document.getElementById('screen-levels'),
  game: document.getElementById('screen-game'),
};

const overlays = {
  pause: document.getElementById('overlay-pause'),
  win: document.getElementById('overlay-win'),
  lose: document.getElementById('overlay-lose'),
};

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const hudPlayerName = document.getElementById('hud-player-name');
const hudLevelName = document.getElementById('hud-level-name');
const menuPlayerName = document.getElementById('menu-player-name');
const inputPlayerName = document.getElementById('input-player-name');
const formProfile = document.getElementById('form-profile');
const hudScore = document.getElementById('hud-score');
const hudBestScore = document.getElementById('hud-best-score');
const hudTimer = document.getElementById('hud-timer');
const hudTeleportLabel = document.getElementById('hud-teleport-label');
const hudTeleportFill = document.getElementById('hud-teleport-fill');
const winStats = document.getElementById('win-stats');
const loseStats = document.getElementById('lose-stats');
const levelList = document.getElementById('level-list');
const levelProgress = document.getElementById('level-progress');
const btnSoundSettings = document.getElementById('btn-sound-settings');
const btnJumpscaresSettings = document.getElementById('btn-jumpscares-settings');
const btnSoundGame = document.getElementById('btn-sound-game');

let gameState = 'MENU';
let currentLevel = null;
let runtimeObstacles = [];
let player = null;
let cameraX = 0;
let elapsed = 0;
let score = 0;
let lastTime = 0;
let animationId = null;
let scareEffect = null;
let triggeredScares = new Set();
let jumpscaresEnabled = localStorage.getItem(JUMPSCARE_KEY) !== 'false';

function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.remove('active'));
  screens[name].classList.add('active');
}

function hideOverlays() {
  Object.values(overlays).forEach((o) => o.classList.remove('active'));
}

function toggleSound() {
  setMuted(!isMuted());
  const label = `Sound: ${isMuted() ? 'OFF' : 'ON'}`;
  btnSoundSettings.textContent = label;
  btnSoundGame.textContent = label;
}

function openLevelSelect() {
  loadProgress();
  const completedCount = LEVELS.filter((l) => l.completed).length;
  levelProgress.textContent = `Progress: ${completedCount} / ${LEVELS.length} Levels Completed`;
  levelList.innerHTML = '';

  LEVELS.forEach((level) => {
    const card = document.createElement('button');
    card.className = 'level-card';
    card.disabled = !level.unlocked;

    const status = level.completed
      ? '✅ Completed'
      : level.unlocked
        ? 'Unlocked'
        : '🔒 Locked';
    card.innerHTML = `
      <span class="level-card-num">Level ${level.id}</span>
      <span class="level-card-name">${level.name}</span>
      <span class="level-card-name">${status} | Best: ${level.bestScore || 0}</span>
    `;

    if (level.unlocked) {
      card.addEventListener('click', () => startLevel(level));
    }
    levelList.appendChild(card);
  });

  showScreen('levels');
}

function updateTeleportHud(cooldown) {
  const ratio = Math.max(0, Math.min(1, 1 - cooldown / 0.28));
  hudTeleportFill.style.width = `${Math.round(ratio * 100)}%`;
  const ready = cooldown <= 0;
  hudTeleportFill.classList.toggle('recharging', !ready);
  hudTeleportLabel.textContent = ready ? 'TP: Ready' : 'TP: ...';
}

function startLevel(level) {
  currentLevel = level;
  runtimeObstacles = initLevelObstacles(level);
  player = createPlayer(level.speed);
  cameraX = Math.max(0, player.x - 180);
  elapsed = 0;
  score = 0;
  scareEffect = null;
  triggeredScares = new Set();
  gameState = 'PLAYING';
  lastTime = performance.now();

  hudLevelName.textContent = level.name;
  hudScore.textContent = 'Score: 0';
  hudBestScore.textContent = `Best: ${getBestScore(level.id)}`;
  hudTimer.textContent = 'Time: 0.0s';
  updateTeleportHud(0);
  hideOverlays();
  clearInput();
  startAmbience();
  showScreen('game');

  if (!animationId) {
    animationId = requestAnimationFrame(loop);
  }
}

function pauseGame() {
  if (gameState !== 'PLAYING') return;
  gameState = 'PAUSED';
  clearInput();
  overlays.pause.classList.add('active');
}

function resumeGame() {
  if (gameState !== 'PAUSED') return;
  gameState = 'PLAYING';
  lastTime = performance.now();
  clearInput();
  hideOverlays();
}

function restartLevel() {
  if (currentLevel) startLevel(currentLevel);
}

function stopToLevels() {
  gameState = 'MENU';
  stopAmbience();
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
  hideOverlays();
  openLevelSelect();
}

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  if (consumePress(['Escape', 'KeyP'])) {
    if (gameState === 'PLAYING') pauseGame();
    else if (gameState === 'PAUSED') resumeGame();
  }
  if (consumePress(['KeyR']) && (gameState === 'PLAYING' || gameState === 'PAUSED')) {
    restartLevel();
  }

  if (gameState === 'PLAYING' && currentLevel && player) {
    const actions = {
      dash: isHeld(['ShiftLeft', 'ShiftRight']),
      teleport: consumePress(['KeyE']),
    };

    updateDynamicObstacles(runtimeObstacles, dt);
    updatePlayer(player, dt, actions, runtimeObstacles);
    cameraX = Math.max(0, player.x - 180);
    elapsed += dt;
    score = Math.floor(player.x / 10 + elapsed * 10);

    hudScore.textContent = `Score: ${score}`;
    hudTimer.textContent = `Time: ${elapsed.toFixed(1)}s`;
    updateTeleportHud(player.teleportCooldown);

    // Jumpscare triggers (lethal if player doesn't teleport within 0.45s)
    if (scareEffect) {
      if (player.surface !== scareEffect.startSurface) {
        scareEffect = null;
      } else {
        scareEffect.timer -= dt;
        if (scareEffect.timer <= 0) {
          scareEffect = null;
          gameState = 'LOSE';
          stopAmbience();
          playHit();
          playGameOver();
          const best = updateBestScore(currentLevel.id, score);
          hudBestScore.textContent = `Best: ${best}`;
          loseStats.textContent = `Score: ${score} | Time: ${elapsed.toFixed(1)}s`;
          overlays.lose.classList.add('active');
        }
      }
    }
    if (jumpscaresEnabled && currentLevel.scares) {
      currentLevel.scares.forEach((scare, idx) => {
        if (!triggeredScares.has(idx) && player.x >= scare.x) {
          triggeredScares.add(idx);
          const randomVariant = Math.random() < 0.5 ? 'eye' : 'fangs';
          scareEffect = {
            variant: scare.moving ? randomVariant : scare.variant,
            moving: Boolean(scare.moving),
            startSurface: player.surface,
            timer: 1.0,
          };
          playJumpscare(Boolean(scare.moving));
        }
      });
    }

    // Check obstacle collision
    const hit = runtimeObstacles.some((obs) => rectsOverlap(player, getObstacleRect(obs)));
    if (hit) {
      gameState = 'LOSE';
      stopAmbience();
      playHit();
      playGameOver();
      const best = updateBestScore(currentLevel.id, score);
      hudBestScore.textContent = `Best: ${best}`;
      loseStats.textContent = `Score: ${score} | Time: ${elapsed.toFixed(1)}s`;
      overlays.lose.classList.add('active');
    } else if (player.x >= currentLevel.goalX) {
      gameState = 'WIN';
      stopAmbience();
      playWin();
      markLevelCompleted(currentLevel.id, score);
      const best = getBestScore(currentLevel.id);
      hudBestScore.textContent = `Best: ${best}`;
      const next = LEVELS.find((l) => l.id === currentLevel.id + 1);
      winStats.textContent = `Score: ${score} | Time: ${elapsed.toFixed(1)}s | Best: ${best}`;
      document.getElementById('btn-next-level').style.display = next ? 'block' : 'none';
      overlays.win.classList.add('active');
    }
  }

  if (currentLevel && player) {
    renderGame(ctx, canvas, { player, level: currentLevel, obstacles: runtimeObstacles, cameraX, scareEffect });
  }

  animationId = requestAnimationFrame(loop);
}

function applyPlayerName(name) {
  const clean = (name || '').trim() || 'Ninja';
  menuPlayerName.textContent = clean;
  hudPlayerName.textContent = clean;
  inputPlayerName.value = clean === 'Ninja' ? '' : clean;
  setPlayerProgressKey(clean);
  loadProgress();
  return clean;
}

function initProfile() {
  const saved = localStorage.getItem(PROFILE_KEY);
  applyPlayerName(saved || 'Ninja');
  inputPlayerName.value = '';
  showScreen('profile');
}

// Wire UI
initInput();
initAudio();
loadProgress();
const initialSoundLabel = `Sound: ${isMuted() ? 'OFF' : 'ON'}`;
btnSoundSettings.textContent = initialSoundLabel;
btnSoundGame.textContent = initialSoundLabel;
btnJumpscaresSettings.textContent = `Jumpscares: ${jumpscaresEnabled ? 'ON' : 'OFF'}`;
btnJumpscaresSettings.addEventListener('click', () => {
  jumpscaresEnabled = !jumpscaresEnabled;
  localStorage.setItem(JUMPSCARE_KEY, String(jumpscaresEnabled));
  btnJumpscaresSettings.textContent = `Jumpscares: ${jumpscaresEnabled ? 'ON' : 'OFF'}`;
});
initProfile();

document.querySelectorAll('.btn').forEach((btn) => {
  btn.addEventListener('click', () => playMenuClick());
});

formProfile.addEventListener('submit', (e) => {
  e.preventDefault();
  const clean = applyPlayerName(inputPlayerName.value);
  localStorage.setItem(PROFILE_KEY, clean);
  showScreen('menu');
});

document.getElementById('btn-play').addEventListener('click', () => startLevel(LEVELS[0]));
document.getElementById('btn-level-select').addEventListener('click', openLevelSelect);
document.getElementById('btn-settings').addEventListener('click', () => showScreen('settings'));
document.getElementById('btn-back-from-settings').addEventListener('click', () => showScreen('menu'));
btnSoundSettings.addEventListener('click', toggleSound);
btnSoundGame.addEventListener('click', toggleSound);
document.getElementById('btn-back-to-menu').addEventListener('click', () => showScreen('menu'));
document.getElementById('btn-back-to-menu-from-levels').addEventListener('click', () => showScreen('menu'));
document.getElementById('btn-back-to-levels').addEventListener('click', stopToLevels);
document.getElementById('btn-pause').addEventListener('click', pauseGame);
document.getElementById('btn-restart').addEventListener('click', restartLevel);
document.getElementById('btn-resume').addEventListener('click', resumeGame);
document.getElementById('btn-pause-restart').addEventListener('click', restartLevel);
document.getElementById('btn-pause-levels').addEventListener('click', stopToLevels);
document.getElementById('btn-win-restart').addEventListener('click', restartLevel);
document.getElementById('btn-win-levels').addEventListener('click', stopToLevels);
document.getElementById('btn-lose-restart').addEventListener('click', restartLevel);
document.getElementById('btn-lose-levels').addEventListener('click', stopToLevels);
document.getElementById('btn-next-level').addEventListener('click', () => {
  const next = LEVELS.find((l) => l.id === currentLevel.id + 1);
  if (next) startLevel(next);
});

// Difficulty buttons (kept for compatibility if needed)
document.querySelectorAll('.difficulty-btn').forEach((btn) => {
  btn.addEventListener('click', openLevelSelect);
});
