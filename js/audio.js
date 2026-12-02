const SOUND_KEY = 'teleport_dash_muted';

let ctx = null;
let muted = false;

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
}

export function isMuted() {
  return muted;
}

export function playMenuClick() {
  playTone(520, 0.05, 'sine', 0.08, 680);
}

export function playDash() {
  playTone(260, 0.15, 'sawtooth', 0.1, 520);
}

export function playTeleport() {
  playTone(760, 0.16, 'triangle', 0.14, 240);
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

export function playJumpscare() {
  playTone(110, 0.28, 'sawtooth', 0.16, 480);
  playTone(117, 0.25, 'square', 0.12, 65);
}
