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

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

export function playJump() {
  playTone(320, 0.12, 'square', 0.1, 560);
}

export function playDash() {
  playTone(220, 0.14, 'sawtooth', 0.1, 440);
}

export function playTeleport() {
  playTone(680, 0.16, 'triangle', 0.15, 240);
}

export function playHit() {
  playTone(140, 0.24, 'sawtooth', 0.16, 55);
}

export function playWin() {
  playTone(523, 0.12, 'triangle', 0.14, 784);
}
