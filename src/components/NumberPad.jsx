import { useState } from 'react';

export default function NumberPad({ onAnswer, allowNegative = false }) {
  const [input, setInput] = useState('');

  const handleDigit = (d) => {
    setInput(prev => prev + d);
  };

  const handleNegative = () => {
    setInput(prev => {
      if (prev.startsWith('-')) return prev.slice(1);
      return '-' + prev;
    });
  };

  const handleBackspace = () => {
    setInput(prev => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    const num = parseInt(input, 10);
    if (!isNaN(num)) {
      onAnswer(num);
      setInput('');
    }
  };

  const btnClass = `rounded-2xl text-2xl md:text-3xl font-bold min-h-[64px] min-w-[64px]
    transition-all duration-100 active:scale-95`;

  return (
    <div className="w-full max-w-sm mx-auto">
      {/* Display */}
      <div className="bg-navyLight border-2 border-slate-600 rounded-2xl px-6 py-4 mb-4
        text-4xl md:text-5xl font-bold text-center min-h-[72px] tracking-wider">
        {input || <span className="text-slate-600">—</span>}
      </div>

      {/* Pad */}
      <div className="grid grid-cols-3 gap-3">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => (
          <button
            key={d}
            onClick={() => handleDigit(String(d))}
            className={`${btnClass} bg-navyLight border-2 border-slate-600 active:bg-slate-700`}
          >
            {d}
          </button>
        ))}

        {/* Bottom row */}
        {allowNegative ? (
          <button onClick={handleNegative}
            className={`${btnClass} bg-navyLight border-2 border-slate-600 active:bg-slate-700`}>
            +/−
          </button>
        ) : (
          <div />
        )}

        <button onClick={() => handleDigit('0')}
          className={`${btnClass} bg-navyLight border-2 border-slate-600 active:bg-slate-700`}>
          0
        </button>

        <button onClick={handleBackspace}
          className={`${btnClass} bg-slate-700 border-2 border-slate-500 text-bright active:bg-slate-600`}>
          ⌫
        </button>
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        className={`${btnClass} w-full mt-3 bg-accent text-white py-4 active:bg-accentDark
          shadow-lg shadow-accent/30`}
      >
        Submit
      </button>
    </div>
  );
}
