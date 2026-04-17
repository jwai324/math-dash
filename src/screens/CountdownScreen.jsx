import { useState, useEffect } from 'react';
import { playCountdownBeep, playGoBeep } from '../utils/sounds';
import { isSoundEnabled } from '../utils/storage';

export default function CountdownScreen({ onComplete }) {
  const [count, setCount] = useState(3);

  useEffect(() => {
    const soundOn = isSoundEnabled();
    if (soundOn && count > 0) playCountdownBeep();
    if (soundOn && count === 0) playGoBeep();

    if (count === 0) {
      const t = setTimeout(onComplete, 500);
      return () => clearTimeout(t);
    }

    const t = setTimeout(() => setCount(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [count, onComplete]);

  return (
    <div className="flex items-center justify-center h-full">
      <div key={count} className="animate-fade-in-scale">
        {count > 0 ? (
          <span className="text-[120px] md:text-[180px] font-black text-white drop-shadow-lg">
            {count}
          </span>
        ) : (
          <span className="text-[120px] md:text-[180px] font-black text-correct drop-shadow-lg">
            GO!
          </span>
        )}
      </div>
    </div>
  );
}
