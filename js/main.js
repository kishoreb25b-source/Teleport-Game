import { LEVELS, getLevelsByDifficulty, getObstacleRect } from './levels.js';
import { createPlayer, updatePlayer, rectsOverlap } from './player.js';
import { initInput, consumePress, clearInput } from './input.js';
import { initAudio, setMuted, isMuted, playHit, playGameOver, playWin, playMenuClick } from './audio.js';
import { renderGame } from './renderer.js';

const PROFILE_KEY = 'teleport_dash_player_name';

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
const hudTimer = document.getElementById('hud-timer');
const winStats = document.getElementById('win-stats');
const levelList = document.getElementById('level-list');
const levelSelectHeading = document.getElementById('level-select-heading');
const btnSoundSettings = document.getElementById('btn-sound-settings');
const btnSoundGame = document.getElementById('btn-sound-game');

let gameState = 'MENU';
let currentLevel = null;
let player = null;
let cameraX = 0;
let elapsed = 0;
let score = 0;
let lastTime = 0;
let animationId = null;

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

function openLevelSelect(difficulty) {
  const title = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  levelSelectHeading.textContent = `${title} Levels`;
  levelList.innerHTML = '';

  getLevelsByDifficulty(difficulty).forEach((level) => {
    const btn = document.createElement('button');
    btn.className = 'btn btn-primary';
    btn.textContent = level.unlocked ? level.name : `${level.name} (Locked)`;
    btn.disabled = !level.unlocked;
    if (level.unlocked) {
      btn.addEventListener('click', () => startLevel(level));
    }
    levelList.appendChild(btn);
  });

  showScreen('levels');
}

function startLevel(level) {
  currentLevel = level;
  player = createPlayer(level.speed);
  cameraX = Math.max(0, player.x - 180);
  elapsed = 0;
  score = 0;
  gameState = 'PLAYING';
  lastTime = performance.now();

  hudLevelName.textContent = level.name;
  hudScore.textContent = 'Score: 0';
  hudTimer.textContent = 'Time: 0.0s';
  hideOverlays();
  clearInput();
  showScreen('game');

  if (!animationId) {
    animationId = requestAnimationFrame(loop);
  }
}

function pauseGame() {
  if (gameState !== 'PLAYING') return;
  gameState = 'PAUSED';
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
  hideOverlays();
  openLevelSelect(currentLevel ? currentLevel.difficulty : 'easy');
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
      dash: consumePress(['ShiftLeft', 'ShiftRight']),
      teleport: consumePress(['KeyE']),
    };

    updatePlayer(player, dt, actions, currentLevel.obstacles);
    cameraX = Math.max(0, player.x - 180);
    elapsed += dt;
    score = Math.floor(player.x / 10);

    hudScore.textContent = `Score: ${score}`;
    hudTimer.textContent = `Time: ${elapsed.toFixed(1)}s`;

    // Check obstacle collision
    const hit = currentLevel.obstacles.some((obs) => rectsOverlap(player, getObstacleRect(obs)));
    if (hit) {
      gameState = 'LOSE';
      playHit();
      playGameOver();
      overlays.lose.classList.add('active');
    } else if (player.x >= currentLevel.goalX) {
      gameState = 'WIN';
      playWin();
      const next = LEVELS.find((l) => l.id === currentLevel.id + 1);
      if (next) next.unlocked = true;
      winStats.textContent = `Score: ${score} | Time: ${elapsed.toFixed(1)}s`;
      document.getElementById('btn-next-level').style.display = next ? 'block' : 'none';
      overlays.win.classList.add('active');
    }
  }

  if (currentLevel && player) {
    renderGame(ctx, canvas, { player, level: currentLevel, cameraX });
  }

  animationId = requestAnimationFrame(loop);
}

function applyPlayerName(name) {
  const clean = (name || '').trim() || 'Ninja';
  menuPlayerName.textContent = clean;
  hudPlayerName.textContent = clean;
  inputPlayerName.value = clean === 'Ninja' ? '' : clean;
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
const initialSoundLabel = `Sound: ${isMuted() ? 'OFF' : 'ON'}`;
btnSoundSettings.textContent = initialSoundLabel;
btnSoundGame.textContent = initialSoundLabel;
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
document.getElementById('btn-level-select').addEventListener('click', () => showScreen('difficulty'));
document.getElementById('btn-settings').addEventListener('click', () => showScreen('settings'));
document.getElementById('btn-back-from-settings').addEventListener('click', () => showScreen('menu'));
btnSoundSettings.addEventListener('click', toggleSound);
btnSoundGame.addEventListener('click', toggleSound);
document.getElementById('btn-back-to-menu').addEventListener('click', () => showScreen('menu'));
document.getElementById('btn-back-to-difficulty').addEventListener('click', () => showScreen('difficulty'));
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

document.querySelectorAll('.difficulty-btn').forEach((btn) => {
  btn.addEventListener('click', () => openLevelSelect(btn.dataset.difficulty));
});
