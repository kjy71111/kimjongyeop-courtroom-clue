/* ------------------------------------------------------------------
 * 「이의 있음!」 법정 추리 보드 — 게임 규칙(순수 로직)
 *
 * 규칙 요약
 *  - 사건 파일 봉인: 용의자 1 · 수법 1 · 장소 1  (정답 3장)
 *  - 나머지 13장의 "알리바이 기록 카드"는 증인 5명이 나눠 가진다.
 *  - 플레이어는 주사위로 장소를 옮긴 뒤, 그 장소에서 [용의자 + 수법]을 조합해 심문한다.
 *    심문 조합 = {용의자, 수법, 지금 있는 장소} 세 가지.
 *  - 증인은 그중 하나를 반박하는 카드 1장을 공개한다 → 그 항목은 사건에서 제외.
 *  - 아무도 반박하지 못하면? 세 가지가 모두 봉인된 사건 파일과 일치한다는 뜻이다.
 *  - 검사(AI)도 턴마다 추리를 진행한다. 검사 추리도 100%가 되기 전에
 *    「이의 있습니다!」로 진범·수법·장소를 지목하면 승리.
 * ------------------------------------------------------------------ */

import {
  PLACES,
  SUSPECTS,
  TECHNIQUES,
  THEMES,
  cardLabel,
  placeById,
  suspectById,
  techniqueById,
  type Card,
  type Dimension,
  type Solution,
} from './data.ts';

export const MAX_ASKS = 2;
export const RIVAL_GOAL = 100;

export type Phase = 'roll' | 'act' | 'rival' | 'over';
export type Winner = 'player' | 'rival' | null;
export type EndReason = 'accused-right' | 'accused-wrong' | 'rival-solved' | null;

export interface Guess {
  suspectId: string;
  techniqueId: string;
  locationId: string;
}

export interface LogEntry {
  id: number;
  round: number;
  kind: 'player' | 'rival' | 'system';
  text: string;
}

export interface RivalReport {
  roll: number;
  from: number;
  to: number;
  gain: number;
  progress: number;
  message: string;
  clueCard: Card | null;
  clueWitness: string | null;
}

export interface GameState {
  seed: number;
  themeId: string;
  solution: Solution;
  hands: Record<string, Card[]>;
  /** 아직 공개되지 않은 카드(증인 보관) */
  hiddenDeck: Card[];
  playerPos: number;
  rivalPos: number;
  round: number;
  phase: Phase;
  asksThisTurn: number;
  /** 공개된 카드 id 목록 */
  known: string[];
  /** 수동 메모: 'suspect:xxx' -> true */
  manual: Record<string, boolean>;
  aiProgress: number;
  rivalTurns: number;
  log: LogEntry[];
  logSeq: number;
  winner: Winner;
  endReason: EndReason;
  lastRoll: number | null;
  asks: number;
  guess: Guess | null;
  rivalReport: RivalReport | null;
  /** 아무도 반박하지 못한 조합 */
  sealedFind: Guess | null;
}

export interface Reveal {
  kind: 'card' | 'sealed';
  witnessId: string | null;
  witnessName: string | null;
  card: Card | null;
  line: string;
  note: string;
  /** 이미 알고 있던 카드인지 */
  stale: boolean;
}

/* ------------------------------- RNG ------------------------------- */

export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(list: T[], rng: () => number): T[] {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

const pick = <T,>(list: T[], rng: () => number): T => list[Math.floor(rng() * list.length)];

/* ----------------------------- 카드 덱 ----------------------------- */

export function buildDeck(): Card[] {
  const cards: Card[] = [];
  for (const s of SUSPECTS) {
    cards.push({ id: `suspect:${s.id}`, dim: 'suspect', refId: s.id, label: s.name });
  }
  for (const t of TECHNIQUES) {
    cards.push({ id: `technique:${t.id}`, dim: 'technique', refId: t.id, label: t.name });
  }
  for (const p of PLACES) {
    cards.push({ id: `location:${p.id}`, dim: 'location', refId: p.id, label: p.name });
  }
  return cards;
}

export const totalCardCount = buildDeck().length;

const solutionCardIds = (sol: Solution): string[] => [
  `suspect:${sol.suspectId}`,
  `technique:${sol.techniqueId}`,
  `location:${sol.locationId}`,
];

/* ----------------------------- 새 게임 ----------------------------- */

export function newGame(seedInput?: number, themeId?: string): GameState {
  const seed = typeof seedInput === 'number' ? seedInput : Math.floor(Math.random() * 2 ** 31);
  const rng = makeRng(seed);
  const theme = themeId ? THEMES.find((t) => t.id === themeId) ?? pick(THEMES, rng) : pick(THEMES, rng);
  const solution: Solution = {
    suspectId: pick(SUSPECTS, rng).id,
    techniqueId: pick(TECHNIQUES, rng).id,
    locationId: pick(PLACES, rng).id,
  };
  const sealed = solutionCardIds(solution);
  const rest = shuffle(
    buildDeck().filter((c) => !sealed.includes(c.id)),
    rng,
  );
  const hands: Record<string, Card[]> = {};
  for (const s of SUSPECTS) hands[s.id] = [];
  rest.forEach((card, i) => {
    hands[SUSPECTS[i % SUSPECTS.length].id].push(card);
  });

  return {
    seed,
    themeId: theme.id,
    solution,
    hands,
    hiddenDeck: rest.slice(),
    playerPos: 0,
    rivalPos: 3,
    round: 1,
    phase: 'roll',
    asksThisTurn: 0,
    known: [],
    manual: {},
    aiProgress: 0,
    rivalTurns: 0,
    log: [
      {
        id: 1,
        round: 0,
        kind: 'system',
        text: `${theme.title} — 사건 파일이 봉인되었습니다. 주사위를 굴려 첫 장소로 이동하세요.`,
      },
    ],
    logSeq: 2,
    winner: null,
    endReason: null,
    lastRoll: null,
    asks: 0,
    guess: null,
    rivalReport: null,
    sealedFind: null,
  };
}

/* ------------------------------ 파생값 ------------------------------ */

export function currentPlaceId(state: GameState): string {
  return PLACES[state.playerPos].id;
}

export function knownCards(state: GameState): Card[] {
  const all = buildDeck();
  return state.known
    .map((id) => all.find((c) => c.id === id))
    .filter((c): c is Card => Boolean(c));
}

export function isEliminated(state: GameState, dim: Dimension, refId: string): boolean {
  const key = `${dim}:${refId}`;
  if (state.known.includes(key)) return true;
  return Boolean(state.manual[key]);
}

export function eliminatedManualOnly(state: GameState, dim: Dimension, refId: string): boolean {
  const key = `${dim}:${refId}`;
  return !state.known.includes(key) && Boolean(state.manual[key]);
}

export function remainingCandidates(
  state: GameState,
  dim: Dimension,
  all: readonly { id: string }[],
): string[] {
  return all.filter((x) => !isEliminated(state, dim, x.id)).map((x) => x.id);
}

export function hasSolved(state: GameState): boolean {
  const suspectsLeft = remainingCandidates(state, 'suspect', SUSPECTS);
  const techniquesLeft = remainingCandidates(state, 'technique', TECHNIQUES);
  const placesLeft = remainingCandidates(state, 'location', PLACES);
  return suspectsLeft.length === 1 && techniquesLeft.length === 1 && placesLeft.length === 1;
}

/* ------------------------------ 유틸 ------------------------------ */

function nextLog(state: GameState, kind: LogEntry['kind'], text: string): LogEntry[] {
  return [...state.log, { id: state.logSeq, round: state.round, kind, text }];
}

function addKnown(state: GameState, cardId: string): void {
  if (!state.known.includes(cardId)) state.known = [...state.known, cardId];
}

/* ----------------------------- 주사위 ----------------------------- */

export function rollDice(state: GameState): number {
  const rng = makeRng((state.seed + state.round * 104729 + state.asks * 31) >>> 0);
  return 1 + Math.floor(rng() * 6);
}

export function finishMove(state: GameState, roll: number): GameState {
  const next: GameState = { ...state };
  next.playerPos = (state.playerPos + roll) % PLACES.length;
  next.phase = 'act';
  next.asksThisTurn = 0;
  next.lastRoll = roll;
  next.log = nextLog(
    next,
    'system',
    `${roll}칸 이동 → 「${placeById(PLACES[next.playerPos].id).name}」 도착. 이 장소에서 심문할 수 있습니다.`,
  );
  next.logSeq = state.logSeq + 1;
  return next;
}

/* ----------------------------- 심문 ----------------------------- */

const lineFor = (witnessId: string, card: Card): string => {
  const w = suspectById(witnessId);
  if (card.dim === 'suspect') {
    if (card.refId === witnessId) return `${w.name}: “제 알리바이는 기록으로 남아 있습니다. 그 시각 저는 그곳에 없었습니다.”`;
    return `${w.name}: “${card.label} 씨는 그 시각 현장에 없었습니다. 제가 직접 봤어요.”`;
  }
  if (card.dim === 'technique') {
    return `${w.name}: “${card.label}이라니요. 그걸 준비할 시간도, 도구도 없었습니다.”`;
  }
  return `${w.name}: “${card.label}에는 그날 밤 발자국 하나 없었습니다. 출입 기록도 비어 있어요.”`;
};

export interface InterrogateResult {
  state: GameState;
  reveal: Reveal;
}

export function interrogate(
  prev: GameState,
  suspectId: string,
  techniqueId: string,
): InterrogateResult | null {
  if (prev.phase !== 'act' || prev.asksThisTurn >= MAX_ASKS || prev.winner) return null;
  const locationId = currentPlaceId(prev);
  const wanted = [`suspect:${suspectId}`, `technique:${techniqueId}`, `location:${locationId}`];
  const order = [suspectId, ...SUSPECTS.filter((s) => s.id !== suspectId).map((s) => s.id)];

  let picked: { witnessId: string; card: Card; stale: boolean } | null = null;
  // 1순위: 아직 공개되지 않은 카드
  for (const w of order) {
    const card = prev.hands[w].find((c) => wanted.includes(c.id) && !prev.known.includes(c.id));
    if (card) {
      picked = { witnessId: w, card, stale: false };
      break;
    }
  }
  // 2순위: 이미 공개된 카드라도 반박은 한다
  if (!picked) {
    for (const w of order) {
      const card = prev.hands[w].find((c) => wanted.includes(c.id));
      if (card) {
        picked = { witnessId: w, card, stale: true };
        break;
      }
    }
  }

  const next: GameState = { ...prev };
  next.asksThisTurn = prev.asksThisTurn + 1;
  next.asks = prev.asks + 1;
  next.logSeq = prev.logSeq + 1;

  const place = placeById(locationId);
  const suspect = suspectById(suspectId);
  const technique = techniqueById(techniqueId);

  if (!picked) {
    const guess: Guess = { suspectId, techniqueId, locationId };
    next.sealedFind = guess;
    next.log = [
      ...prev.log,
      {
        id: next.logSeq,
        round: prev.round,
        kind: 'player',
        text: `「${place.name}」에서 ${suspect.name} × ${technique.name} 심문 — 아무도 반박하지 못했습니다.`,
      },
    ];
    next.logSeq += 1;
    return {
      state: next,
      reveal: {
        kind: 'sealed',
        witnessId: null,
        witnessName: null,
        card: null,
        line: '증인석이 조용해졌습니다. 아무도 이 조합을 반박하지 못합니다.',
        note: `${suspect.name} · ${technique.name} · ${place.name} — 세 가지 모두 사건 파일과 일치합니다. 지금 「이의 있습니다!」로 지목할 수 있습니다.`,
        stale: false,
      },
    };
  }

  addKnown(next, picked.card.id);
  next.log = [
    ...prev.log,
    {
      id: next.logSeq,
      round: prev.round,
      kind: 'player',
      text: `${suspect.name} × ${technique.name} 심문 → ${DIM_LABEL_TEXT[picked.card.dim]} 「${picked.card.label}」 제외`,
    },
  ];
  next.logSeq += 1;

  return {
    state: next,
    reveal: {
      kind: 'card',
      witnessId: picked.witnessId,
      witnessName: suspectById(picked.witnessId).name,
      card: picked.card,
      line: lineFor(picked.witnessId, picked.card),
      note: `${DIM_LABEL_TEXT[picked.card.dim]} 「${picked.card.label}」은(는) 범행에서 제외됩니다.`,
      stale: picked.stale,
    },
  };
}

const DIM_LABEL_TEXT: Record<Dimension, string> = {
  suspect: '용의자',
  technique: '수법',
  location: '장소',
};

/* --------------------------- 수동 메모 --------------------------- */

export function toggleManual(state: GameState, dim: Dimension, refId: string): GameState {
  const key = `${dim}:${refId}`;
  const next: GameState = { ...state, manual: { ...state.manual } };
  if (next.manual[key]) delete next.manual[key];
  else next.manual[key] = true;
  return next;
}

/* ---------------------------- 턴 종료 ---------------------------- */

export function endTurn(state: GameState): GameState {
  if (state.phase !== 'act' || state.winner) return state;
  const next: GameState = { ...state };
  next.rivalTurns = state.rivalTurns + 1;
  next.guess = state.guess;
  runRival(next);
  return next;
}

const RIVAL_LINES = [
  '검사: “변호인, 아직도 그 세 사람을 의심하십니까? 시간은 제 편입니다.”',
  '검사: “기록은 이미 절반 넘게 제 손에 있습니다. 서두르시죠.”',
  '검사: “당신의 추리는 감(感)에 기대고 있군요. 저는 기록으로 갑니다.”',
  '검사: “이의를 제기하려면 근거가 있어야 합니다. 지금은 없어 보이는군요.”',
  '검사: “법정에서 시간을 끄는 것도 전략이라면, 전략이시군요.”',
  '검사: “거의 다 왔습니다. 당신이 지목하기 전에 제가 끝내겠습니다.”',
];

function runRival(state: GameState): void {
  const rng = makeRng((state.seed + state.rivalTurns * 7919 + state.round * 13) >>> 0);
  const roll = 1 + Math.floor(rng() * 6);
  const from = state.rivalPos;
  const to = (from + roll) % PLACES.length;
  // 턴이 지날수록 검사의 추리 속도가 빨라진다 (초반은 여유, 후반은 압박)
  const gain = 7 + Math.floor(state.round * 0.9) + Math.floor(rng() * 3);
  state.rivalPos = to;
  state.aiProgress = Math.min(RIVAL_GOAL, state.aiProgress + gain);
  state.round = state.round + 1;
  state.asksThisTurn = 0;
  state.lastRoll = null;
  state.logSeq = state.logSeq + 1;

  // 격턴마다 검찰이 확보한 기록 1장을 공개한다.
  let clueCard: Card | null = null;
  let clueWitness: string | null = null;
  if (state.rivalTurns % 2 === 0) {
    const pool: { witnessId: string; card: Card }[] = [];
    for (const s of SUSPECTS) {
      for (const c of state.hands[s.id]) {
        if (!state.known.includes(c.id)) pool.push({ witnessId: s.id, card: c });
      }
    }
    if (pool.length > 0) {
      const chosen = pool[Math.floor(rng() * pool.length)];
      clueCard = chosen.card;
      clueWitness = suspectById(chosen.witnessId).name;
      addKnown(state, chosen.card.id);
      state.log = [
        ...state.log,
        {
          id: state.logSeq,
          round: state.round,
          kind: 'rival',
          text: `검찰 확보 기록 (${clueWitness}) → ${DIM_LABEL_TEXT[clueCard.dim]} 「${clueCard.label}」 제외`,
        },
      ];
      state.logSeq += 1;
    }
  }

  const message =
    state.aiProgress >= 80
      ? '검사: “이제 마지막 한 조각입니다. 변호인, 지금 아니면 영영 기회는 없습니다.”'
      : RIVAL_LINES[Math.floor(rng() * RIVAL_LINES.length)];

  state.log = [
    ...state.log,
    {
      id: state.logSeq,
      round: state.round - 1,
      kind: 'rival',
      text: `검사 ${roll}칸 이동 → 「${PLACES[to].name}」 · 추리도 +${gain}% (${state.aiProgress}%)`,
    },
  ];
  state.logSeq += 1;

  state.rivalReport = {
    roll,
    from,
    to,
    gain,
    progress: state.aiProgress,
    message,
    clueCard,
    clueWitness,
  };

  if (state.aiProgress >= RIVAL_GOAL) {
    state.phase = 'over';
    state.winner = 'rival';
    state.endReason = 'rival-solved';
  } else {
    state.phase = 'roll';
  }
  state.logSeq += 1;
}

/* ---------------------------- 최종 지목 ---------------------------- */

export function aiWinner(state: GameState): GameState {
  if (state.winner) return state;
  return { ...state, phase: 'over', winner: 'rival', endReason: 'rival-solved' };
}

export function accuse(state: GameState, guess: Guess): GameState {
  if (state.phase === 'over') return state;
  const next: GameState = { ...state, guess };
  next.logSeq = state.logSeq + 1;
  const hit =
    guess.suspectId === state.solution.suspectId &&
    guess.techniqueId === state.solution.techniqueId &&
    guess.locationId === state.solution.locationId;
  next.phase = 'over';
  next.winner = hit ? 'player' : 'rival';
  next.endReason = hit ? 'accused-right' : 'accused-wrong';
  next.log = [
    ...state.log,
    {
      id: next.logSeq,
      round: state.round,
      kind: 'player',
      text: hit ? '「이의 있습니다!」 지목이 사건 파일과 일치했습니다.' : '「이의 있습니다!」 지목이 사건 파일과 어긋났습니다.',
    },
  ];
  next.logSeq += 1;
  return next;
}

/* ------------------------------ 등급 ------------------------------ */

export interface Grade {
  key: string;
  title: string;
  comment: string;
}

export function gradeOf(state: GameState): Grade {
  if (state.winner !== 'player') {
    return {
      key: 'D',
      title: '재심 청구',
      comment: '이번 판은 검사에게 넘어갔습니다. 같은 사건은 다시 나오지 않으니, 다음 판에서 설욕해 보세요.',
    };
  }
  const turns = state.round;
  if (turns <= 5)
    return { key: 'S', title: '천재 변호사', comment: '다섯 턴 만에 사건 파일을 열었습니다. 증인석이 당신 편이었습니다.' };
  if (turns <= 8)
    return { key: 'A', title: '베테랑 변호사', comment: '빠른 판단과 정확한 심문. 법정을 장악한 추리였습니다.' };
  if (turns <= 11)
    return { key: 'B', title: '성실한 변호사', comment: '차근차근 기록을 모아 정답에 도달했습니다. 안정적인 승리입니다.' };
  return { key: 'C', title: '집념의 변호사', comment: '아슬아슬했지만 끝까지 포기하지 않았습니다. 그것도 실력입니다.' };
}

/* 결과 화면용 사건 전말 */
export function storyOf(state: GameState): { heading: string; paragraphs: string[]; solutionLine: string } {
  const sol = state.solution;
  const s = suspectById(sol.suspectId);
  const t = techniqueById(sol.techniqueId);
  const p = placeById(sol.locationId);
  const theme = THEMES.find((x) => x.id === state.themeId) ?? THEMES[0];
  const paragraphs = [
    `${s.name}(${s.role}) — 동기는 분명했습니다. ${s.motive}.`,
    `수법은 ${t.name}. ${t.detail}.`,
    `장소는 ${p.name}. ${p.detail}. ${theme.resolve}`,
  ];

  if (state.winner === 'player') {
    paragraphs.push(
      `당신이 마지막까지 남긴 세 장의 기록이 사건 파일과 정확히 겹쳤습니다. ${state.round}턴, 심문 ${state.asks}회 만의 결론이었습니다.`,
    );
  } else if (state.endReason === 'accused-wrong' && state.guess) {
    const gs = suspectById(state.guess.suspectId);
    const gt = techniqueById(state.guess.techniqueId);
    const gp = placeById(state.guess.locationId);
    paragraphs.push(
      `당신이 지목한 조합은 ${gs.name} · ${gt.name} · ${gp.name}이었습니다. 증인석의 기록이 그 조합을 반박했고, 재판은 그대로 검찰의 손으로 넘어갔습니다.`,
    );
  } else {
    paragraphs.push(
      `당신이 기록을 모으는 사이, 검사가 먼저 사건 파일을 완성했습니다. 진범은 ${s.name}이었습니다.`,
    );
  }

  return {
    heading: `사건 전말 · ${theme.title}`,
    paragraphs,
    solutionLine: `${s.name} · ${t.name} · ${p.name}`,
  };
}

export function guessText(guess: Guess): string {
  return `${cardLabel('suspect', guess.suspectId)} · ${cardLabel('technique', guess.techniqueId)} · ${cardLabel('location', guess.locationId)}`;
}
