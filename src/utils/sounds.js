let audioCtx = null;

function getCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  // Resume if suspended (browser autoplay policy)
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone(frequency, duration, type = 'sine', volume = 0.3) {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.value = volume;
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
}

export function playCorrect() {
  const ctx = getCtx();
  const now = ctx.currentTime;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = 'sine';
  osc1.frequency.value = 523; // C5
  osc2.type = 'sine';
  osc2.frequency.value = 659; // E5

  gain.gain.value = 0.25;
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc1.stop(now + 0.1);
  osc2.start(now + 0.1);
  osc2.stop(now + 0.2);
}

export function playWrong() {
  playTone(200, 0.3, 'sawtooth', 0.2);
}

export function playCountdownBeep() {
  playTone(440, 0.15, 'sine', 0.2);
}

export function playGoBeep() {
  playTone(660, 0.2, 'sine', 0.25);
}

export function playFanfare() {
  const ctx = getCtx();
  const now = ctx.currentTime;
  const notes = [523, 659, 784]; // C5, E5, G5
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.value = 0.25;
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15 * (i + 1) + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + 0.15 * i);
    osc.stop(now + 0.15 * (i + 1) + 0.2);
  });
}

// Ensure AudioContext is created on first user interaction
export function initAudio() {
  getCtx();
}
