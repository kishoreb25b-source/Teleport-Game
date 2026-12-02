const SOUND_KEY = 'teleport_dash_muted';

let ctx = null;
let muted = false;
let ambienceNodes = null;
let lastWarningTime = 0;

function getContext() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume();
  }
  return ctx;
}

function playTone(freq, duration, type = 'sine', volume = 0.14, slideTo = null) {
  if (muted) return;
  const audio = getContext();
  if (!audio) return;

  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  }

  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export function initAudio() {
  muted = localStorage.getItem(SOUND_KEY) === 'true';
}

export function setMuted(value) {
  muted = Boolean(value);
  localStorage.setItem(SOUND_KEY, String(muted));
  if (ambienceNodes && ctx) {
    ambienceNodes.gain.gain.setValueAtTime(muted ? 0 : 0.025, ctx.currentTime);
  }
}

export function isMuted() {
  return muted;
}

export function startAmbience() {
  const audio = getContext();
  if (!audio || ambienceNodes) return;

  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(55, audio.currentTime);
  gain.gain.setValueAtTime(muted ? 0 : 0.025, audio.currentTime);

  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start();
  ambienceNodes = { osc, gain };
}

export function stopAmbience() {
  if (!ambienceNodes) return;
  try {
    ambienceNodes.osc.stop();
    ambienceNodes.osc.disconnect();
    ambienceNodes.gain.disconnect();
  } catch {
    // Ignore if already stopped
  }
  ambienceNodes = null;
}

export function playMenuClick() {
  playTone(520, 0.05, 'sine', 0.08, 680);
}

export function playDash() {
  playTone(240, 0.18, 'sawtooth', 0.09, 540);
}

export function playTeleport() {
  playTone(780, 0.16, 'triangle', 0.13, 240);
  playTone(1120, 0.12, 'sine', 0.07, 420);
}

export function playWarning() {
  const now = performance.now();
  if (now - lastWarningTime < 650) return;
  lastWarningTime = now;
  playTone(440, 0.07, 'sine', 0.05, 360);
}

export function playHit() {
  playTone(150, 0.18, 'sawtooth', 0.15, 65);
}

export function playGameOver() {
  playTone(220, 0.35, 'triangle', 0.14, 90);
}

export function playWin() {
  playTone(523, 0.14, 'triangle', 0.14, 784);
}

export function playBlocked() {
  playTone(130, 0.08, 'square', 0.07, 95);
}

export function playJumpscare(moving = false) {
  if (moving) {
    playTone(92, 0.34, 'sawtooth', 0.18, 520);
    playTone(105, 0.3, 'square', 0.13, 58);
  } else {
    playTone(110, 0.28, 'sawtooth', 0.16, 480);
    playTone(117, 0.25, 'square', 0.12, 65);
  }
}
