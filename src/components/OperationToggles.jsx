const ALL_OPS = [
  { key: '+', label: '+' },
  { key: '-', label: '−' },
  { key: '×', label: '×' },
  { key: '÷', label: '÷' },
  { key: 'patterns', label: 'Patterns' },
];

export default function OperationToggles({ selected, onChange }) {
  const toggle = (key) => {
    let next;
    if (selected.includes(key)) {
      next = selected.filter(k => k !== key);
    } else {
      next = [...selected, key];
    }
    // At least one must be selected
    if (next.length > 0) onChange(next);
  };

  return (
    <div className="flex flex-wrap gap-3">
      {ALL_OPS.map(op => {
        const active = selected.includes(op.key);
        return (
          <button
            key={op.key}
            onClick={() => toggle(op.key)}
            className={`px-6 py-4 rounded-2xl text-xl font-bold transition-all duration-150
              ${active
                ? 'bg-accent text-white shadow-lg shadow-accent/30 scale-105'
                : 'bg-navyLight text-slate-400 border-2 border-slate-600'
              }
              active:scale-95 min-w-[64px] min-h-[64px]`}
          >
            {op.label}
          </button>
        );
      })}
    </div>
  );
}
