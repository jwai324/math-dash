export default function Timer({ elapsedMs }) {
  const totalSeconds = Math.floor(elapsedMs / 1000);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');

  return (
    <div className="text-3xl md:text-4xl font-bold font-mono text-slate-300 tracking-wider">
      {minutes}:{seconds}
    </div>
  );
}