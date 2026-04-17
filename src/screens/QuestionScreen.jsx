import { useState, useEffect, useRef } from 'react';
import Timer from '../components/Timer';
import StreakCounter from '../components/StreakCounter';
import MultipleChoice from '../components/MultipleChoice';
import NumberPad from '../components/NumberPad';
import { playCorrect, playWrong } from '../utils/sounds';
import { isSoundEnabled } from '../utils/storage';

export default function QuestionScreen({ questions, config, onFinish }) {
  const [qIndex, setQIndex] = useState(0);
  const [phase, setPhase] = useState('question');
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [shaking, setShaking] = useState(false);
  const [flashColor, setFlashColor] = useState(null);
  const [elapsed, setElapsed] = useState(0);

  const startTimeRef = useRef(Date.now());
  const rafRef = useRef(null);
  const finalTimeRef = useRef(0);

  useEffect(() => {
    const tick = () => {
      const ms = Date.now() - startTimeRef.current;
      setElapsed(ms);
      finalTimeRef.current = ms;
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const question = questions[qIndex];
  const soundOn = isSoundEnabled();
  const canBeNegative = config.skillLevel >= 4 && config.operations.includes('-');

  useEffect(() => {
    if (phase === 'go') {
      const t = setTimeout(() => {
        setQIndex(i => i + 1);
        setPhase('question');
      }, 1500);
      return () => clearTimeout(t);
    }
  }, [phase]);

  const handleAnswer = (playerAnswer) => {
    const correct = playerAnswer === question.answer;
    const newAnswers = [...answers, {
      question: question.text,
      playerAnswer,
      correctAnswer: question.answer,
      correct,
    }];
    setAnswers(newAnswers);

    if (correct) {
      if (soundOn) playCorrect();
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > bestStreak) setBestStreak(newStreak);
      setFlashColor('correct');
      setPhase('correct');
      setTimeout(() => {
        setFlashColor(null);
        if (qIndex >= questions.length - 1) {
          onFinish({
            answers: newAnswers,
            totalTime: finalTimeRef.current,
            bestStreak: Math.max(bestStreak, newStreak),
          });
        } else {
          setPhase('go');
        }
      }, 1000);
    } else {
      if (soundOn) playWrong();
      setStreak(0);
      setShaking(true);
      setFlashColor('wrong');
      setPhase('wrong');
      setTimeout(() => setShaking(false), 500);

      setTimeout(() => {
        setFlashColor(null);
        if (config.penalty) {
          setPhase('penalty');
          setTimeout(() => {
            if (qIndex >= questions.length - 1) {
              onFinish({
                answers: newAnswers,
                totalTime: finalTimeRef.current,
                bestStreak,
              });
            } else {
              setPhase('go');
            }
          }, 3000);
        } else {
          if (qIndex >= questions.length - 1) {
            onFinish({
              answers: newAnswers,
              totalTime: finalTimeRef.current,
              bestStreak,
            });
          } else {
            setPhase('go');
          }
        }
      }, 2000);
    }
  };

  const bgFlash = flashColor === 'correct' ? 'bg-correct/10' : flashColor === 'wrong' ? 'bg-wrong/10' : '';

  return (
    <div className={`relative flex flex-col h-full px-4 py-4 transition-colors duration-300 ${bgFlash}`}>
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <Timer elapsedMs={elapsed} />
        <div className="text-lg md:text-xl font-semibold text-slate-400">
          {qIndex + 1} / {questions.length}
        </div>
        <StreakCounter streak={streak} />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center min-h-0">
        <div className={`text-center mb-6 ${shaking ? 'animate-shake' : ''}`}>
          <div className="text-4xl md:text-6xl font-black whitespace-pre-line leading-tight">
            {question.text}
          </div>
        </div>

        {phase === 'wrong' && (
          <div className="text-2xl md:text-3xl font-bold text-correct mb-4 animate-slide-up">
            Answer: {question.answer}
          </div>
        )}

        {phase === 'question' && (
          <div className="w-full animate-fade-in-scale">
            {question.format === 'mc' ? (
              <MultipleChoice
                key={qIndex}
                choices={question.choices}
                correctAnswer={question.answer}
                onAnswer={handleAnswer}
              />
            ) : (
              <NumberPad
                key={qIndex}
                onAnswer={handleAnswer}
                allowNegative={canBeNegative}
              />
            )}
          </div>
        )}
      </div>

      {phase === 'go' && (
        <div className="absolute inset-0 flex items-center justify-center bg-navy/95 z-10">
          <span className="text-[100px] md:text-[140px] font-black text-correct animate-pulse-slow drop-shadow-lg">
            GO!
          </span>
        </div>
      )}

      {phase === 'penalty' && (
        <div className="absolute inset-0 flex items-center justify-center bg-navy/95 z-10 px-8">
          <div className="text-center animate-fade-in-scale">
            <div className="text-6xl md:text-7xl font-black text-bright mb-4">
              DO 5 JUMPING JACKS!
            </div>
            <p className="text-2xl text-slate-400">Before the next question...</p>
          </div>
        </div>
      )}
    </div>
  );
}