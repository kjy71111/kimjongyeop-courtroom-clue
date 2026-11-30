/**
 * 밸런스 시뮬레이션 — 게임 로직만 돌려 승률·평균 턴을 확인한다.
 *   npm run sim            (기본 2000판)
 *   npm run sim -- 5000
 */
import { PLACES, SUSPECTS, TECHNIQUES } from '../src/game/data.ts';
import {
  MAX_ASKS,
  accuse,
  currentPlaceId,
  endTurn,
  finishMove,
  interrogate,
  isEliminated,
  newGame,
  rollDice,
  type GameState,
} from '../src/game/logic.ts';

const N = Number(process.argv[2] ?? 2000);
const CASUAL = process.argv.includes('--casual');

function left(state: GameState) {
  return {
    s: SUSPECTS.filter((x) => !isEliminated(state, 'suspect', x.id)),
    t: TECHNIQUES.filter((x) => !isEliminated(state, 'technique', x.id)),
    p: PLACES.filter((x) => !isEliminated(state, 'location', x.id)),
  };
}

function playOne(seed: number) {
  let st = newGame(seed);
  let guard = 0;
  while (st.phase !== 'over' && guard < 400) {
    guard += 1;
    if (st.phase === 'roll') {
      st = finishMove(st, rollDice(st));
      continue;
    }
    if (st.phase === 'act') {
      // 확실해지면 즉시 지목
      const l = left(st);
      if (l.s.length === 1 && l.t.length === 1 && l.p.length === 1) {
        st = accuse(st, { suspectId: l.s[0].id, techniqueId: l.t[0].id, locationId: l.p[0].id });
        continue;
      }
      // 아무도 반박 못 한 조합이 있으면 지목
      if (st.sealedFind) {
        st = accuse(st, st.sealedFind);
        continue;
      }
      if (st.asksThisTurn >= MAX_ASKS) {
        st = endTurn(st);
        continue;
      }
      // 캐주얼 모델: 가끔 한 번만 묻고 넘어가고, 가끔 이미 지운 항목도 다시 묻는다
      if (CASUAL) {
        if (st.asksThisTurn > 0 && Math.random() < 0.45) {
          st = endTurn(st);
          continue;
        }
        if (Math.random() < 0.2) {
          const s = SUSPECTS[Math.floor(Math.random() * SUSPECTS.length)];
          const t = TECHNIQUES[Math.floor(Math.random() * TECHNIQUES.length)];
          const res = interrogate(st, s.id, t.id);
          st = res ? res.state : st;
          continue;
        }
      }
      // 아직 모르는 항목 위주로 조합 (남은 후보 중 무작위)
      const l2 = left(st);
      const s = l2.s[Math.floor(Math.random() * l2.s.length)];
      const t = l2.t[Math.floor(Math.random() * l2.t.length)];
      const res = interrogate(st, s.id, t.id);
      st = res ? res.state : st;
      continue;
    }
    break;
  }
  return {
    win: st.winner === 'player',
    rounds: st.round,
    asks: st.asks,
    progress: st.aiProgress,
    solved: st.phase === 'over',
    reason: st.endReason,
    sealed: Boolean(st.sealedFind),
  };
}

let wins = 0;
let roundsSum = 0;
let asksSum = 0;
let progressSum = 0;
let sealed = 0;
let stuck = 0;
const roundHist: Record<number, number> = {};
const reasons: Record<string, number> = {};

for (let i = 0; i < N; i += 1) {
  const r = playOne(1000 + i * 7919);
  if (!r.solved) stuck += 1;
  if (r.win) wins += 1;
  if (r.sealed) sealed += 1;
  roundsSum += r.rounds;
  asksSum += r.asks;
  progressSum += r.progress;
  roundHist[r.rounds] = (roundHist[r.rounds] ?? 0) + 1;
  reasons[String(r.reason)] = (reasons[String(r.reason)] ?? 0) + 1;
}

console.log(`시뮬레이션 ${N}판`);
console.log(`승률            : ${((wins / N) * 100).toFixed(1)}%`);
console.log(`평균 턴         : ${(roundsSum / N).toFixed(2)}`);
console.log(`평균 심문       : ${(asksSum / N).toFixed(2)}`);
console.log(`평균 검사 추리도: ${(progressSum / N).toFixed(1)}%`);
console.log(`완전한 반론 발견: ${((sealed / N) * 100).toFixed(1)}%`);
console.log(`미종료          : ${stuck}`);
console.log('종료 사유       :', reasons);
console.log(
  '턴 분포         :',
  Object.keys(roundHist)
    .map(Number)
    .sort((a, b) => a - b)
    .map((k) => `${k}:${roundHist[k]}`)
    .join('  '),
);
