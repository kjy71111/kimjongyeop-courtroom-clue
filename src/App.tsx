import { useCallback, useEffect, useState } from 'react';
import StartScreen, { type BestRecord } from './components/StartScreen.tsx';
import GameScreen from './components/GameScreen.tsx';
import ResultScreen from './components/ResultScreen.tsx';
import { accuse, gradeOf, newGame, type GameState, type Guess } from './game/logic.ts';

const BEST_KEY = 'ccg.best.v1';

function loadBest(): BestRecord | null {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BestRecord;
    if (typeof parsed?.rounds !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

export default function App() {
  const [state, setState] = useState<GameState | null>(null);
  const [best, setBest] = useState<BestRecord | null>(() => loadBest());
  const [isRecord, setIsRecord] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [state?.phase]);

  const start = useCallback(() => {
    setState(newGame());
    setIsRecord(false);
  }, []);

  const handleAccuse = useCallback(
    (guess: Guess) => {
      if (!state || state.phase === 'over') return;
      const next = accuse(state, guess);
      setState(next);
      if (next.winner !== 'player') return;

      // 최고 기록 갱신 (한 판에 한 번만)
      const prevBest = loadBest();
      if (prevBest && prevBest.rounds <= next.round) return;
      const record: BestRecord = {
        rounds: next.round,
        grade: gradeOf(next).key,
        date: new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }),
      };
      try {
        window.localStorage.setItem(BEST_KEY, JSON.stringify(record));
      } catch {
        /* 저장 실패는 무시 */
      }
      setBest(record);
      setIsRecord(true);
    },
    [state],
  );

  if (!state) return <StartScreen onStart={start} best={best} />;

  if (state.phase === 'over') {
    return <ResultScreen state={state} isRecord={isRecord} onRestart={start} />;
  }

  return <GameScreen state={state} onState={setState} onAccuse={handleAccuse} />;
}
