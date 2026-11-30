import { useEffect, useRef, useState } from 'react';
import { DIM_ICON, PLACES, SUSPECTS, TECHNIQUES, placeById, themeById } from '../game/data.ts';
import {
  MAX_ASKS,
  currentPlaceId,
  endTurn,
  finishMove,
  interrogate,
  isEliminated,
  rollDice,
  toggleManual,
  type GameState,
  type Guess,
  type Reveal,
} from '../game/logic.ts';
import Board from './Board.tsx';
import DeductionNote from './DeductionNote.tsx';
import InterrogationPanel from './InterrogationPanel.tsx';
import TurnLog from './TurnLog.tsx';
import RevealModal from './RevealModal.tsx';
import AccusationModal from './AccusationModal.tsx';
import { Modal } from './Modal.tsx';
import { RivalMeter } from './ui.tsx';

type Tab = 'ask' | 'note' | 'log';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'ask', label: '심문', icon: '🔎' },
  { id: 'note', label: '추리 노트', icon: '🗒️' },
  { id: 'log', label: '기록', icon: '📜' },
];

export default function GameScreen({
  state,
  onState,
  onAccuse,
}: {
  state: GameState;
  onState: (s: GameState) => void;
  onAccuse: (g: Guess) => void;
}) {
  const [tab, setTab] = useState<Tab>('ask');
  const [suspectId, setSuspectId] = useState<string | null>(null);
  const [techniqueId, setTechniqueId] = useState<string | null>(null);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [accusing, setAccusing] = useState(false);
  const [helping, setHelping] = useState(false);
  const [dice, setDice] = useState<{ value: number; rolling: boolean }>({ value: 0, rolling: false });
  const [animPos, setAnimPos] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [rivalBanner, setRivalBanner] = useState(false);
  const timers = useRef<number[]>([]);

  const theme = themeById(state.themeId);
  const place = placeById(currentPlaceId(state));
  const shownPos = animPos ?? state.playerPos;
  const asksLeft = MAX_ASKS - state.asksThisTurn;

  const after = (ms: number, fn: () => void) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  };

  useEffect(
    () => () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    },
    [],
  );

  // 검사 턴 배너
  useEffect(() => {
    if (!state.rivalReport) return;
    setRivalBanner(true);
    const id = window.setTimeout(() => setRivalBanner(false), 3600);
    return () => window.clearTimeout(id);
  }, [state.rivalTurns, state.rivalReport]);

  // 턴이 새로 시작되면 심문 탭으로
  useEffect(() => {
    if (state.phase === 'act') setTab('ask');
  }, [state.phase]);

  const handleRoll = () => {
    if (busy || state.phase !== 'roll') return;
    const roll = rollDice(state);
    const start = state.playerPos;
    setBusy(true);
    setSuspectId(null);
    setTechniqueId(null);
    setDice({ value: roll, rolling: true });

    const flicker = window.setInterval(() => {
      setDice({ value: 1 + Math.floor(Math.random() * 6), rolling: true });
    }, 85);
    timers.current.push(flicker);

    after(520, () => {
      window.clearInterval(flicker);
      setDice({ value: roll, rolling: false });
      let step = 0;
      const tick = () => {
        step += 1;
        setAnimPos((start + step) % PLACES.length);
        if (step < roll) after(165, tick);
        else
          after(240, () => {
            setAnimPos(null);
            setBusy(false);
            onState(finishMove(state, roll));
          });
      };
      after(60, tick);
    });
  };

  const handleAsk = () => {
    if (!suspectId || !techniqueId) return;
    const res = interrogate(state, suspectId, techniqueId);
    if (!res) return;
    onState(res.state);
    setReveal(res.reveal);
    setTechniqueId(null);
    if (res.state.asksThisTurn >= MAX_ASKS) setSuspectId(null);
  };

  const handleCloseReveal = () => {
    setReveal(null);
    if (state.phase === 'act' && state.asksThisTurn >= MAX_ASKS) setTab('note');
  };

  const handleEndTurn = () => {
    if (busy || state.phase !== 'act') return;
    setSuspectId(null);
    setTechniqueId(null);
    setTab('ask');
    onState(endTurn(state));
  };

  return (
    <div
      className="court-bg flex h-[100dvh] w-full flex-col overflow-hidden"
      data-phase={state.phase}
      data-round={state.round}
    >
      {/* 상단 바 */}
      <header className="shrink-0 border-b border-navy-700/60 px-3 pb-2 pt-2.5 sm:px-4">
        <div className="mx-auto flex w-full max-w-6xl items-start gap-2.5">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate text-[10px] tracking-wide text-gold-400/80">
              <span>{theme.icon}</span>
              <span className="tracking-[0.14em]">사건 파일 · 봉인</span>
            </p>
            <h1 className="truncate font-serif text-[15px] leading-tight text-cream-50 sm:text-[17px]">
              {theme.title}
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="rounded-md border border-navy-600/70 bg-navy-900/70 px-2 py-1 text-center">
              <p className="text-[8.5px] leading-none text-cream-300/45">턴</p>
              <p className="tabular text-[13px] font-semibold leading-tight text-cream-50">{state.round}</p>
            </div>
            <div className="w-[92px] sm:w-[124px]">
              <RivalMeter value={state.aiProgress} compact />
            </div>
            <button
              type="button"
              onClick={() => setHelping(true)}
              aria-label="게임 규칙 보기"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-navy-600/70 text-[11px] text-cream-300/60 hover:text-cream-100"
            >
              ?
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-2 px-3 pb-2 pt-2 sm:px-4 lg:flex-row lg:gap-4 lg:pt-3">
        <section className="flex shrink-0 flex-col gap-2 lg:w-[min(56%,600px)]">
          <Board
            playerPos={shownPos}
            rivalPos={state.rivalPos}
            destination={animPos}
            moving={animPos !== null}
          />
          <div className="flex items-center justify-between gap-2 rounded-lg border border-navy-600/60 bg-navy-900/60 px-2.5 py-1.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="text-[13px]">{place.icon}</span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold text-cream-100">
                  {animPos !== null ? '이동 중…' : `현재 위치 · ${place.name}`}
                </p>
                <p className="truncate text-[9px] text-cream-300/40">
                  {state.phase === 'roll' ? '주사위를 굴려 이동하세요' : `심문 ${asksLeft}/${MAX_ASKS} 남음`}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <span
                className={`grid h-8 w-8 place-items-center rounded-md border text-[16px] ${
                  dice.rolling
                    ? 'dice-shake border-gold-400/60 bg-gold-500/10'
                    : 'border-navy-600/70 bg-navy-800'
                }`}
                aria-label={`주사위 ${dice.value > 0 ? dice.value : '아직'}`}
              >
                {dice.value > 0 ? ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][dice.value - 1] : '–'}
              </span>
              <div className="text-[9px] leading-tight text-cream-300/40">
                <p>주사위</p>
                <p className="tabular text-[11px] text-cream-200/80">{dice.rolling ? '…' : dice.value > 0 ? dice.value : '–'}</p>
              </div>
            </div>
          </div>
          <div className="hidden rounded-lg border border-navy-600/50 bg-navy-900/40 px-2.5 py-2 text-[10.5px] leading-relaxed text-cream-300/45 lg:block">
            <span className="text-gold-300">TIP</span> 심문은 지금 서 있는 장소에서만 할 수 있습니다. 한 턴에{' '}
            {MAX_ASKS}회. 검사 추리도가 100%가 되면 패배하니, 확신이 서면 미루지 말고 지목하세요.
          </div>

          <div className="hidden rounded-xl border border-navy-600/60 bg-navy-900/50 p-3.5 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-[14px] text-cream-50">사건 브리핑</h2>
              <span className="text-[9.5px] tracking-wide text-gold-400/70">CASE FILE</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-cream-200/70">{theme.intro}</p>
            <p className="mt-2 text-[10px] text-cream-300/45">
              피해자 · <span className="text-cream-100/80">{theme.victim}</span>
            </p>
            <div className="mt-auto pt-3">
              <p className="text-[10px] tracking-wide text-cream-300/45">증인석 · 알리바이 기록 보유자</p>
              <div className="mt-1.5 grid grid-cols-5 gap-1">
                {SUSPECTS.map((s) => (
                  <div
                    key={s.id}
                    className={`flex min-w-0 flex-col items-center gap-0.5 rounded-md border px-0.5 py-1 ${
                      isEliminated(state, 'suspect', s.id)
                        ? 'border-crimson-500/25 bg-crimson-950/30 opacity-55'
                        : 'border-navy-600/60 bg-navy-850/60'
                    }`}
                  >
                    <span
                      className="grid h-5 w-5 place-items-center rounded-full text-[8.5px] font-bold text-cream-50"
                      style={{ backgroundColor: isEliminated(state, 'suspect', s.id) ? '#334155' : s.tone }}
                    >
                      {s.glyph}
                    </span>
                    <span
                      className={`max-w-full truncate text-[9.5px] ${
                        isEliminated(state, 'suspect', s.id)
                          ? 'text-cream-300/40 line-through'
                          : 'text-cream-100/85'
                      }`}
                    >
                      {s.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-navy-700/70 bg-navy-950/60 lg:w-[400px] lg:flex-none">
          <div className="flex shrink-0 items-center gap-1 border-b border-navy-700/60 px-1.5 py-1.5" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`flex min-w-0 flex-1 items-center justify-center gap-1 rounded-md px-1 py-1.5 text-[11.5px] font-medium transition ${
                  tab === t.id
                    ? 'bg-gold-500/15 text-gold-200 shadow-[0_0_0_1px_rgba(217,178,94,0.28)_inset]'
                    : 'text-cream-300/55 hover:bg-navy-800/60 hover:text-cream-100'
                }`}
              >
                <span className="text-[11px]">{t.icon}</span>
                <span className="truncate">{t.label}</span>
                {t.id === 'note' && (
                  <span className="tabular rounded bg-navy-700/80 px-1 text-[9px] text-cream-200/70">
                    {state.known.length}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-3 py-2.5">
            {state.phase === 'roll' && tab === 'ask' && (
              <div className="mb-2.5 rounded-lg border border-gold-500/30 bg-gold-500/[0.07] px-2.5 py-2 text-[11px] leading-relaxed text-gold-100/85">
                🎲 먼저 주사위를 굴어 장소로 이동하면 심문할 수 있습니다.
              </div>
            )}
            {tab === 'ask' && (
              <InterrogationPanel
                state={state}
                suspectId={suspectId}
                techniqueId={techniqueId}
                onPickSuspect={setSuspectId}
                onPickTechnique={setTechniqueId}
                onAsk={handleAsk}
              />
            )}
            {tab === 'ask' && (
              <div className="mt-3 hidden lg:block">
                <p className="text-[9.5px] tracking-wide text-cream-300/40">최근 법정 기록</p>
                <ol className="mt-1 flex flex-col gap-1">
                  {state.log.slice(-4).reverse().map((e) => (
                    <li key={e.id} className="flex gap-2 rounded-md border border-navy-700/50 bg-navy-900/40 px-2 py-1 text-[10px] leading-snug text-cream-200/70">
                      <span className="w-7 shrink-0 text-[8.5px] text-cream-300/30">{e.round > 0 ? `${e.round}턴` : '개시'}</span>
                      <span className="min-w-0 flex-1">{e.text}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {tab === 'note' && <DeductionNote state={state} onToggle={(d, id) => onState(toggleManual(state, d, id))} />}
            {tab === 'log' && <TurnLog state={state} />}
          </div>
        </section>
      </main>

      {/* 하단 고정 조작부 */}
      <footer className="shrink-0 border-t border-navy-700/70 bg-navy-950/90 px-3 pb-[calc(env(safe-area-inset-bottom,0px)+8px)] pt-2 backdrop-blur sm:px-4">
        <div className="mx-auto flex w-full max-w-6xl items-stretch gap-2 lg:justify-center">
          {state.phase === 'roll' ? (
            <button
              type="button"
              onClick={handleRoll}
              disabled={busy}
              className={`flex-1 rounded-xl border px-4 py-3 text-[15px] font-semibold transition lg:w-[340px] lg:flex-none ${
                busy
                  ? 'border-navy-600/70 bg-navy-800 text-cream-300/40'
                  : 'border-gold-400/60 bg-gradient-to-b from-gold-300 to-gold-500 text-[#241a06] active:scale-[0.995]'
              }`}
            >
              {busy ? '이동 중…' : '🎲 주사위 굴리기'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleEndTurn}
              className="flex-1 rounded-xl border border-navy-500/70 bg-navy-800/80 px-4 py-3 text-[14px] font-semibold text-cream-100 transition hover:border-gold-500/40 active:scale-[0.995] lg:w-[340px] lg:flex-none"
            >
              ▶ 턴 넘기기 <span className="text-[11px] text-cream-300/50">심문 {asksLeft}/{MAX_ASKS}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setAccusing(true)}
            className="w-[116px] shrink-0 rounded-xl border border-crimson-400/70 bg-gradient-to-b from-crimson-500 to-crimson-600 px-2 py-3 text-[13px] font-bold text-gold-50 transition active:scale-[0.99] sm:w-[150px] sm:text-[14px] lg:w-[200px]"
          >
            이의 있음!
          </button>
        </div>
        <p className="mx-auto mt-1 hidden max-w-6xl text-center text-[9px] text-cream-300/25 sm:block">
          {theme.title} · 매 판 범인·수법·장소가 무작위로 바뀝니다
        </p>
      </footer>

      {reveal && <RevealModal reveal={reveal} onClose={handleCloseReveal} />}
      {accusing && (
        <AccusationModal
          state={state}
          onClose={() => setAccusing(false)}
          onAccuse={(g) => {
            setAccusing(false);
            onAccuse(g);
          }}
        />
      )}
      {helping && (
        <Modal onClose={() => setHelping(false)} labelledBy="help-title">
          <div className="p-4">
            <h2 id="help-title" className="font-serif text-[16px] text-gold-100">
              이렇게 하면 됩니다
            </h2>
            <ol className="mt-2 flex flex-col gap-2 text-[11.5px] leading-relaxed text-cream-200/80">
              <li>
                <b className="text-cream-50">1. 주사위</b> — 굴린 눈금만큼 보드판을 이동합니다. 여섯 장소를 한
                바퀴 도는 구조입니다.
              </li>
              <li>
                <b className="text-cream-50">2. 심문</b> — 도착한 장소에서 용의자 1명 + 수법 1개를 골라
                심문합니다. 한 턴에 {MAX_ASKS}회.
              </li>
              <li>
                <b className="text-cream-50">3. 반박 카드</b> — 증인이 세 항목(용의자·수법·지금 장소) 중 하나를
                부정하는 기록 카드 1장을 보여 줍니다. 그 항목은 제외됩니다.
              </li>
              <li>
                <b className="text-cream-50">4. 완전한 반론</b> — 아무도 반박하지 못하면 세 항목이 모두
                정답입니다. 그때 지목하면 확실합니다.
              </li>
              <li>
                <b className="text-cream-50">5. 이의 있음!</b> — 진범·수법·장소를 골라 지목합니다. 단 한 번,
                검사 추리도 {100}% 전에.
              </li>
            </ol>
            <div className="mt-3 rounded-lg border border-navy-600/60 bg-navy-900/60 px-3 py-2 text-[10.5px] leading-relaxed text-cream-300/55">
              증인은 {SUSPECTS.length}명, 수법은 {TECHNIQUES.length}가지, 장소는 {PLACES.length}곳. 매 판 범인·수법·장소가
              새로 뽑힙니다. 검사는 격턴마다 기록 1장을 확보해 공개하기도 합니다 — 도움도 되지만, 그만큼
              수사는 빨라집니다.
            </div>
            <button
              type="button"
              onClick={() => setHelping(false)}
              className="mt-3 w-full rounded-lg border border-gold-400/60 bg-gradient-to-b from-gold-300 to-gold-500 px-4 py-2.5 text-[13px] font-semibold text-[#241a06]"
            >
              알겠습니다
            </button>
          </div>
        </Modal>
      )}

      {/* 검사 턴 알림 */}
      {rivalBanner && state.rivalReport && (
        <div className="animate-rise pointer-events-none fixed left-1/2 top-[64px] z-40 w-[min(92%,430px)] -translate-x-1/2">
          <div className="rounded-xl border border-crimson-500/50 bg-[linear-gradient(165deg,rgba(60,16,26,0.97),rgba(10,17,32,0.97))] px-3 py-2.5 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.95)]">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[10px] tracking-[0.14em] text-rose-300">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-rose-400 text-[9px] font-bold text-crimson-950">
                  검
                </span>
                검사 턴
              </p>
              <p className="tabular text-[10px] text-cream-300/60">
                주사위 {state.rivalReport.roll} · {placeById(PLACES[state.rivalReport.to].id).name}
              </p>
            </div>
            <p className="mt-1 text-[11.5px] leading-snug text-cream-100/90">{state.rivalReport.message}</p>
            <div className="mt-1.5 flex items-center gap-2 text-[10px] text-cream-300/55">
              <span className="text-rose-300">추리도 +{state.rivalReport.gain}%</span>
              <span className="tabular">{state.rivalReport.progress}%</span>
              {state.rivalReport.clueCard && (
                <span className="ml-auto truncate rounded bg-navy-700/80 px-1.5 py-0.5 text-[9.5px] text-cream-200/80">
                  검찰 확보 · {DIM_ICON[state.rivalReport.clueCard.dim]} {state.rivalReport.clueCard.label} 제외
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
