export default function ReviewScreen({ answers, onBack }) {
  return (
    <div className="h-full flex flex-col px-4 py-4">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <button onClick={onBack} className="text-slate-400 text-lg active:text-white">← Back</button>
        <h2 className="text-2xl font-bold text-accent">Review</h2>
        <div className="w-16" />
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pb-8">
        {answers.map((a, i) => (
          <div
            key={i}
            className={`bg-navyLight rounded-2xl p-4 border-2
              ${a.correct ? 'border-correct/30' : 'border-wrong/30'}`}
          >
            <div className="text-sm text-slate-500 mb-1">Question {i + 1}</div>
            <div className="text-xl md:text-2xl font-bold whitespace-pre-line mb-2">
              {a.question}
            </div>
            <div className="flex items-baseline gap-4">
              <div>
                <span className="text-sm text-slate-400 mr-2">Your answer:</span>
                <span className={`text-xl font-bold ${a.correct ? 'text-correct' : 'text-wrong'}`}>
                  {a.playerAnswer}
                </span>
              </div>
              {!a.correct && (
                <div>
                  <span className="text-sm text-slate-400 mr-2">Correct:</span>
                  <span className="text-xl font-bold text-correct">{a.correctAnswer}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
