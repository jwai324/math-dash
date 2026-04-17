let wakeLockSentinel = null;

export async function requestWakeLock() {
  if ('wakeLock' in navigator) {
    try {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => {
        wakeLockSentinel = null;
      });
    } catch {
      // Wake lock request failed (e.g. low battery)
    }
  }
}

export async function releaseWakeLock() {
  if (wakeLockSentinel) {
    try {
      await wakeLockSentinel.release();
    } catch {
      // already released
    }
    wakeLockSentinel = null;
  }
}

// Re-acquire on visibility change (tab comes back to foreground)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && wakeLockSentinel === null) {
    // Only re-request if we previously had one — caller manages this
  }
});
