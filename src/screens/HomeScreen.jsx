import { useState, useEffect } from 'react';
import { initAudio } from '../utils/sounds';
import { isSoundEnabled, setSoundEnabled } from '../utils/storage';

export default function HomeScreen({ onStart, onPresets }) {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [soundOn, setSoundOn] = useState(isSoundEnabled());

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.();
    }
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full px-6 gap-8">
      <h1 className="text-7xl md:text-8xl font-black text-accent tracking-tight animate-fade-in-scale">
        Math Dash
      </h1>

      <p className="text-slate-400 text-lg -mt-4">Run. Solve. Win.</p>

      <div className="flex flex-col items-center gap-4 w-full max-w-xs">
        <button
          onClick={() => { initAudio(); onStart(); }}
          className="w-full py-5 rounded-2xl bg-accent text-white text-3xl font-bold
            shadow-lg shadow-accent/40 active:scale-95 active:bg-accentDark transition-all"
        >
          Start
        </button>

        <button
          onClick={onPresets}
          className="w-full py-4 rounded-2xl bg-navyLight border-2 border-slate-600
            text-xl font-semibold text-slate-300 active:bg-slate-700 transition-all"
        >
          Presets
        </button>

        <div className="flex gap-3 w-full">
          <button
            onClick={toggleFullscreen}
            className="flex-1 py-3 rounded-2xl bg-navyLight border-2 border-slate-600
              text-base font-semibold text-slate-400 active:bg-slate-700 transition-all"
          >
            Full Screen
          </button>

          <button
            onClick={toggleSound}
            className="flex-1 py-3 rounded-2xl bg-navyLight border-2 border-slate-600
              text-base font-semibold text-slate-400 active:bg-slate-700 transition-all"
          >
            Sound: {soundOn ? 'ON' : 'OFF'}
          </button>
        </div>

        {installPrompt && (
          <button
            onClick={handleInstall}
            className="w-full py-3 rounded-2xl bg-blue-600 text-white text-lg font-semibold
              active:bg-blue-700 transition-all animate-slide-up"
          >
            Install App
          </button>
        )}
      </div>
    </div>
  );
}
