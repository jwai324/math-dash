import { useEffect, useState } from 'react';
import { playFanfare } from '../utils/sounds';
import { isSoundEnabled, checkAndSavePersonalBest } from '../utils/storage';

export default function FinishScreen({ results, config, onReview, onPlayAgain, onHome }) {
  const [isPersonalBest, setIsPersonalBest] = useState(false);

  useEffect(() => {
    if (isSoundEnabled()) playFanfare();
    const pb = checkAndSavePersonalBest(config, results.totalTime);
    setIsPersonalBest(pb);
  }, []);

  const correct = results.answers.filter(a => a.correct).length;
  const total = results.answers.length;
  const totalSec = results.totalTime / 1000;
  const avgSec = totalSec / total;

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center justify-center h-full px-6 gap-6">
      <div className="text-6xl md:text-8xl font-black text-correct animate-fade-in-scale">
        DONE!
      </div>

      {isPersonalBest && (
        <div className="text-2xl md:text-3xl font-bold text-bright animate-pulse-slow">
          NEW PERSONAL BEST! 🏆
        </div>
      )}

      <div className="bg-navyLight rounded-2xl border-2 border-slate-600 p-6 w-full max-w-md
        animate-slide-up">
        <div className="text-lg text-slate-400 mb-1">Player</div>
        <div className="text-2xl font-bold mb-4">{config.playerName}</div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-sm text-slate-400">Total Time</div>
            <div className="text-3xl font-bold font-mono">{formatTime(totalSec)}</div>
          </div>
          <div>
            <div className="text-sm text-slate-400">Score</div>
            <div className="text-3xl font-bold">
              <span className="text-correct">{correct}</span>
              <span className="text-slate-500"> / {total}</span>
            </div>
          </div>
          <div>
            <div className="text-sm text-slate-400">Best Streak</div>
            <div className="text-3xl font-bold text-bright">{results.bestStreak} 🔥</div>
          </div>
          <div>
            <div className="text-sm text-slate-400">Avg / Question</div>
            <div className="text-3xl font-bold font-mono">{avgSec.toFixed(1)}s</div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button
          onClick={onReview}
          className="w-full py-4 rounded-2xl bg-navyLight border-2 border-slate-600
            text-xl font-semibold text-slate-300 active:bg-slate-700 transition-all"
        >
          Review Answers
        </button>
        <button
          onClick={onPlayAgain}
          className="w-full py-4 rounded-2xl bg-accent text-white text-xl font-bold
            shadow-lg shadow-accent/40 active:scale-95 active:bg-accentDark transition-all"
        >
          Play Again
        </button>
        <button
          onClick={onHome}
          className="w-full py-3 rounded-2xl text-lg font-semibold text-slate-400
            active:text-white transition-all"
        >
          Home
        </button>
      </div>
    </div>
  );
}
