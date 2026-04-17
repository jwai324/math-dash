export default function StreakCounter({ streak }) {
  return (
    <div className="text-xl md:text-2xl font-bold text-bright">
      Streak: {streak} {streak >= 3 ? '🔥' : ''}
    </div>
  );
}
