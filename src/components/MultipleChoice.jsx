import { useState } from 'react';

export default function MultipleChoice({ choices, correctAnswer, onAnswer }) {
  const [selected, setSelected] = useState(null);

  const handlePick = (choice) => {
    if (selected !== null) return; // already answered
    setSelected(choice);
    onAnswer(choice);
  };

  return (
    <div className="grid grid-cols-2 gap-4 w-full max-w-lg mx-auto">
      {choices.map((choice, i) => {
        let bg = 'bg-navyLight border-2 border-slate-600 active:bg-slate-700';
        if (selected !== null) {
          if (choice === correctAnswer) bg = 'bg-correct/80 border-2 border-correct text-white';
          else if (choice === selected) bg = 'bg-wrong/80 border-2 border-wrong text-white';
        }
        return (
          <button
            key={i}
            onClick={() => handlePick(choice)}
            className={`${bg} rounded-2xl py-5 px-4 text-3xl md:text-4xl font-bold
              transition-all duration-150 min-h-[80px] active:scale-95`}
          >
            {choice}
          </button>
        );
      })}
    </div>
  );
}
