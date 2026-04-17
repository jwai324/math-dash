import { useState, useCallback } from 'react';
import HomeScreen from './screens/HomeScreen';
import ConfigScreen from './screens/ConfigScreen';
import CountdownScreen from './screens/CountdownScreen';
import QuestionScreen from './screens/QuestionScreen';
import FinishScreen from './screens/FinishScreen';
import ReviewScreen from './screens/ReviewScreen';
import { generateQuestions } from './utils/questionGenerator';
import { requestWakeLock, releaseWakeLock } from './utils/wakeLock';

// Screens: home | config | countdown | game | finish | review
export default function App() {
  const [screen, setScreen] = useState('home');
  const [config, setConfig] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [results, setResults] = useState(null);

  const goHome = useCallback(() => {
    releaseWakeLock();
    setScreen('home');
    setConfig(null);
    setQuestions([]);
    setResults(null);
  }, []);

  const goConfig = useCallback((presetConfig) => {
    setConfig(presetConfig || null);
    setScreen('config');
  }, []);

  const startGame = useCallback((gameConfig) => {
    setConfig(gameConfig);
    const qs = generateQuestions(gameConfig);
    setQuestions(qs);
    requestWakeLock();
    setScreen('countdown');
  }, []);

  const onCountdownComplete = useCallback(() => {
    setScreen('game');
  }, []);

  const onGameFinish = useCallback((gameResults) => {
    releaseWakeLock();
    setResults(gameResults);
    setScreen('finish');
  }, []);

  const goReview = useCallback(() => {
    setScreen('review');
  }, []);

  const playAgain = useCallback(() => {
    setScreen('config');
  }, []);

  switch (screen) {
    case 'home':
      return (
        <HomeScreen
          onStart={() => goConfig()}
          onPresets={() => goConfig()}
        />
      );

    case 'config':
      return (
        <ConfigScreen
          onStartGame={startGame}
          onBack={goHome}
          initialConfig={config}
        />
      );

    case 'countdown':
      return <CountdownScreen onComplete={onCountdownComplete} />;

    case 'game':
      return (
        <QuestionScreen
          questions={questions}
          config={config}
          onFinish={onGameFinish}
        />
      );

    case 'finish':
      return (
        <FinishScreen
          results={results}
          config={config}
          onReview={goReview}
          onPlayAgain={playAgain}
          onHome={goHome}
        />
      );

    case 'review':
      return (
        <ReviewScreen
          answers={results?.answers || []}
          onBack={() => setScreen('finish')}
        />
      );

    default:
      return <HomeScreen onStart={() => goConfig()} onPresets={() => goConfig()} />;
  }
}
