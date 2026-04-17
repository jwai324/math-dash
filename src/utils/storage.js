const KEYS = {
  PRESETS: 'mathDash_presets',
  PERSONAL_BESTS: 'mathDash_personalBests',
  SOUND_ENABLED: 'mathDash_soundEnabled',
};

function safeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable — silently fail
  }
}

// --- Presets ---

export function getPresets() {
  return safeGet(KEYS.PRESETS, []);
}

export function savePreset(name, config) {
  const presets = getPresets();
  presets.push({ name, config, createdAt: Date.now() });
  safeSet(KEYS.PRESETS, presets);
}

export function deletePreset(index) {
  const presets = getPresets();
  presets.splice(index, 1);
  safeSet(KEYS.PRESETS, presets);
}

// --- Personal Bests ---

function configHash(config) {
  const ops = [...config.operations].sort().join(',');
  return `${config.skillLevel}_${ops}_${config.questionCount}`;
}

export function getPersonalBest(config) {
  const bests = safeGet(KEYS.PERSONAL_BESTS, {});
  return bests[configHash(config)] || null;
}

export function checkAndSavePersonalBest(config, timeMs) {
  const bests = safeGet(KEYS.PERSONAL_BESTS, {});
  const key = configHash(config);
  const prev = bests[key];
  if (!prev || timeMs < prev) {
    bests[key] = timeMs;
    safeSet(KEYS.PERSONAL_BESTS, bests);
    return true; // new personal best
  }
  return false;
}

// --- Sound ---

export function isSoundEnabled() {
  return safeGet(KEYS.SOUND_ENABLED, true);
}

export function setSoundEnabled(enabled) {
  safeSet(KEYS.SOUND_ENABLED, enabled);
}
