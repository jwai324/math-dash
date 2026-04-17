import { useState } from 'react';
import OperationToggles from '../components/OperationToggles';
import { getLevelDefaults } from '../utils/questionGenerator';
import { getPresets, savePreset, deletePreset } from '../utils/storage';
import { initAudio } from '../utils/sounds';

const QUESTION_COUNTS = [5, 10, 15, 20];
const LEVELS = [1, 2, 3, 4, 5];
const TIMES_TABLE_NUMBERS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function ConfigScreen({ onStartGame, onBack, initialConfig }) {
  const defaults = getLevelDefaults(initialConfig?.skillLevel || 1);

  const [playerName, setPlayerName] = useState(initialConfig?.playerName || '');
  const [skillLevel, setSkillLevel] = useState(initialConfig?.skillLevel || 1);
  const [operations, setOperations] = useState(initialConfig?.operations || defaults.ops);
  const [numberRange, setNumberRange] = useState(initialConfig?.numberRange || [defaults.min, defaults.max]);
  const [questionCount, setQuestionCount] = useState(initialConfig?.questionCount || 10);
  const [penalty, setPenalty] = useState(initialConfig?.penalty || false);
  const [timesTableNumbers, setTimesTableNumbers] = useState(initialConfig?.timesTableNumbers || []);
  const [showPresets, setShowPresets] = useState(false);
  const [presetName, setPresetName] = useState('');

  const hasMultDiv = operations.includes('\u00d7') || operations.includes('\u00f7');

  const handleLevelChange = (level) => {
    setSkillLevel(level);
    const ld = getLevelDefaults(level);
    setOperations(ld.ops);
    setNumberRange([ld.min, ld.max]);
  };

  const toggleTTNum = (num) => {
    setTimesTableNumbers(prev => {
      if (prev.includes(num)) return prev.filter(n => n !== num);
      return [...prev, num].sort((a, b) => a - b);
    });
  };

  const handleStart = () => {
    if (!playerName.trim()) return;
    initAudio();
    onStartGame({
      playerName: playerName.trim(),
      skillLevel,
      operations,
      numberRange,
      questionCount,
      penalty,
      timesTableNumbers: hasMultDiv ? timesTableNumbers : [],
    });
  };

  const handleSavePreset = () => {
    if (!presetName.trim()) return;
    savePreset(presetName.trim(), {
      playerName, skillLevel, operations, numberRange, questionCount, penalty,
      timesTableNumbers: hasMultDiv ? timesTableNumbers : [],
    });
    setPresetName('');
  };

  const handleLoadPreset = (cfg) => {
    setPlayerName(cfg.playerName || '');
    setSkillLevel(cfg.skillLevel);
    setOperations(cfg.operations);
    setNumberRange(cfg.numberRange);
    setQuestionCount(cfg.questionCount);
    setPenalty(cfg.penalty || false);
    setTimesTableNumbers(cfg.timesTableNumbers || []);
    setShowPresets(false);
  };

  const presets = getPresets();
  const lbl = 'text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2';
  const sec = 'mb-5';

  return (
    <div className="h-full overflow-y-auto px-4 py-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="text-slate-400 text-lg active:text-white">Back</button>
        <h2 className="text-2xl font-bold text-accent">Game Setup</h2>
        <div className="w-16" />
      </div>

      <div className={sec}>
        <label className={lbl}>Player Name</label>
        <input type="text" value={playerName} onChange={(e) => setPlayerName(e.target.value)} placeholder="Enter name..." className="w-full bg-navyLight border-2 border-slate-600 rounded-2xl px-5 py-4 text-xl text-white placeholder-slate-500 focus:border-accent focus:outline-none" />
      </div>

      <div className={sec}>
        <label className={lbl}>Skill Level</label>
        <div className="flex gap-3">
          {LEVELS.map(l => (
            <button key={l} onClick={() => handleLevelChange(l)} className={'flex-1 py-4 rounded-2xl text-xl font-bold transition-all active:scale-95 ' + (l === skillLevel ? 'bg-accent text-white shadow-lg shadow-accent/30' : 'bg-navyLight text-slate-400 border-2 border-slate-600')}>{l}</button>
          ))}
        </div>
        <p className="text-xs text-slate-500 mt-1">Level {skillLevel}: Ages {skillLevel <= 1 ? '4-5' : skillLevel === 2 ? '5-6' : skillLevel === 3 ? '6-8' : skillLevel === 4 ? '8-10' : '10+'}</p>
      </div>

      <div className={sec}>
        <label className={lbl}>Operations</label>
        <OperationToggles selected={operations} onChange={setOperations} />
      </div>

      {hasMultDiv && (
        <div className={sec}>
          <label className={lbl}>Times Tables (optional)</label>
          <p className="text-xs text-slate-500 mb-3">Pick specific numbers to drill. Leave empty to use the number range instead.</p>
          <div className="flex flex-wrap gap-2">
            {TIMES_TABLE_NUMBERS.map(num => (
              <button key={num} onClick={() => toggleTTNum(num)} className={'w-14 h-14 rounded-xl text-xl font-bold transition-all active:scale-95 ' + (timesTableNumbers.includes(num) ? 'bg-bright text-navy shadow-lg shadow-bright/30' : 'bg-navyLight text-slate-400 border-2 border-slate-600')}>{num}</button>
            ))}
          </div>
          {timesTableNumbers.length > 0 && (
            <p className="text-xs text-bright mt-2">Drilling: {timesTableNumbers.join(', ')} x (0-10)</p>
          )}
        </div>
      )}

      <div className={sec}>
        <label className={lbl}>Number Range</label>
        <div className="flex items-center gap-4">
          <input type="number" value={numberRange[0]} onChange={(e) => setNumberRange([parseInt(e.target.value) || 0, numberRange[1]])} className="w-24 bg-navyLight border-2 border-slate-600 rounded-xl px-4 py-3 text-xl text-white text-center focus:border-accent focus:outline-none" />
          <span className="text-slate-400 text-xl">to</span>
          <input type="number" value={numberRange[1]} onChange={(e) => setNumberRange([numberRange[0], parseInt(e.target.value) || 0])} className="w-24 bg-navyLight border-2 border-slate-600 rounded-xl px-4 py-3 text-xl text-white text-center focus:border-accent focus:outline-none" />
        </div>
      </div>

      <div className={sec}>
        <label className={lbl}>Questions</label>
        <div className="flex gap-3">
          {QUESTION_COUNTS.map(n => (
            <button key={n} onClick={() => setQuestionCount(n)} className={'flex-1 py-4 rounded-2xl text-xl font-bold transition-all active:scale-95 ' + (n === questionCount ? 'bg-accent text-white shadow-lg shadow-accent/30' : 'bg-navyLight text-slate-400 border-2 border-slate-600')}>{n}</button>
          ))}
        </div>
      </div>

      <div className={sec}>
        <button onClick={() => setPenalty(!penalty)} className={'w-full py-4 rounded-2xl text-lg font-semibold transition-all active:scale-95 ' + (penalty ? 'bg-bright/20 border-2 border-bright text-bright' : 'bg-navyLight border-2 border-slate-600 text-slate-400')}>Wrong Answer Penalty: {penalty ? 'ON' : 'OFF'}</button>
        {penalty && (<p className="text-sm text-bright mt-2 text-center">Wrong answer = 5 jumping jacks before next question!</p>)}
      </div>

      <div className={sec}>
        <div className="flex gap-3">
          <input type="text" value={presetName} onChange={(e) => setPresetName(e.target.value)} placeholder="Preset name..." className="flex-1 bg-navyLight border-2 border-slate-600 rounded-xl px-4 py-3 text-base text-white placeholder-slate-500 focus:border-accent focus:outline-none" />
          <button onClick={handleSavePreset} className="px-5 py-3 rounded-xl bg-navyLight border-2 border-slate-600 text-slate-300 font-semibold active:bg-slate-700 transition-all">Save</button>
          <button onClick={() => setShowPresets(!showPresets)} className="px-5 py-3 rounded-xl bg-navyLight border-2 border-slate-600 text-slate-300 font-semibold active:bg-slate-700 transition-all">Load</button>
        </div>
        {showPresets && presets.length > 0 && (
          <div className="mt-3 bg-navyLight rounded-xl border-2 border-slate-600 overflow-hidden">
            {presets.map((p, i) => (
              <div key={i} className="flex items-center justify-between px-4 py-3 border-b border-slate-700 last:border-0">
                <button onClick={() => handleLoadPreset(p.config)} className="text-left flex-1 text-white font-medium active:text-accent">{p.name}</button>
                <button onClick={() => deletePreset(i)} className="text-wrong text-sm font-semibold px-3 py-1 active:opacity-50">Delete</button>
              </div>
            ))}
          </div>
        )}
        {showPresets && presets.length === 0 && (<p className="text-sm text-slate-500 mt-2 text-center">No saved presets.</p>)}
      </div>

      <button onClick={handleStart} disabled={!playerName.trim()} className={'w-full py-5 rounded-2xl text-3xl font-bold transition-all active:scale-95 shadow-lg mt-2 mb-8 ' + (playerName.trim() ? 'bg-accent text-white shadow-accent/40 active:bg-accentDark' : 'bg-slate-700 text-slate-500 cursor-not-allowed shadow-none')}>Start Game</button>
    </div>
  );
}