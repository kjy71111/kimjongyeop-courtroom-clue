import { SUSPECTS, TECHNIQUES, placeById } from '../game/data.ts';
import { MAX_ASKS, currentPlaceId, isEliminated, type GameState } from '../game/logic.ts';
import { Pill } from './ui.tsx';

export default function InterrogationPanel({
  state,
  suspectId,
  techniqueId,
  onPickSuspect,
  onPickTechnique,
  onAsk,
}: {
  state: GameState;
  suspectId: string | null;
  techniqueId: string | null;
  onPickSuspect: (id: string) => void;
  onPickTechnique: (id: string) => void;
  onAsk: () => void;
}) {
  const place = placeById(currentPlaceId(state));
  const left = MAX_ASKS - state.asksThisTurn;
  const ready = Boolean(suspectId && techniqueId) && left > 0 && state.phase === 'act';
  const placeLeft = !isEliminated(state, 'location', place.id);

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[9.5px] tracking-wide text-cream-300/45">지금 서 있는 장소</p>
          <p className="flex items-center gap-1.5 font-serif text-[14px] text-cream-50">
            <span>{place.icon}</span>
            <span className="truncate">{place.name}</span>
            {placeLeft ? (
              <span className="rounded bg-gold-500/15 px-1 py-px font-sans text-[9px] text-gold-300">미확인</span>
            ) : (
              <span className="rounded bg-navy-600/60 px-1 py-px font-sans text-[9px] text-cream-300/50 line-through">
                제외됨
              </span>
            )}
          </p>
        </div>
        <Pill tone={left > 0 ? 'gold' : 'slate'}>
          심문 {left}/{MAX_ASKS}
        </Pill>
      </div>

      <div>
        <div className="mb-1 flex items-baseline gap-1.5">
          <span className="grid h-[14px] w-[14px] place-items-center rounded bg-gold-500/15 text-[8.5px] text-gold-300">
            1
          </span>
          <span className="text-[11px] font-semibold text-cream-100">용의자</span>
          <span className="text-[9.5px] text-cream-300/40">
            {SUSPECTS.filter((s) => !isEliminated(state, 'suspect', s.id)).length}명 남음
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1">
          {SUSPECTS.map((s) => {
            const out = isEliminated(state, 'suspect', s.id);
            const active = suspectId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                data-pick="suspect"
                disabled={out || left === 0}
                onClick={() => onPickSuspect(s.id)}
                aria-pressed={active}
                aria-label={`용의자 ${s.name}`}
                className={`relative flex min-w-0 flex-col items-center gap-0.5 rounded-lg border px-0.5 py-1.5 transition ${
                  out
                    ? 'cursor-not-allowed border-navy-700/60 bg-navy-900/50 opacity-45'
                    : active
                      ? 'border-gold-400 bg-gold-500/15 shadow-[0_0_0_1px_rgba(217,178,94,0.35)]'
                      : 'border-navy-600/70 bg-navy-850/70 hover:border-gold-500/40'
                }`}
              >
                <span
                  className="grid h-[22px] w-[22px] place-items-center rounded-full text-[9.5px] font-bold text-cream-50"
                  style={{ backgroundColor: out ? '#334155' : s.tone }}
                >
                  {s.glyph}
                </span>
                <span
                  className={`max-w-full truncate text-[10.5px] font-medium leading-tight ${
                    out ? 'text-cream-300/50 line-through' : active ? 'text-gold-200' : 'text-cream-100'
                  }`}
                >
                  {s.name}
                </span>
                {out && <span className="absolute right-0.5 top-0.5 text-[9px] text-crimson-400">✕</span>}
              </button>
            );
          })}
        </div>
        {suspectId && (
          <p className="mt-1 truncate text-[9.5px] text-cream-300/45">
            {SUSPECTS.find((s) => s.id === suspectId)?.role}
          </p>
        )}
      </div>

      <div>
        <div className="mb-1 flex items-baseline gap-1.5">
          <span className="grid h-[14px] w-[14px] place-items-center rounded bg-gold-500/15 text-[8.5px] text-gold-300">
            2
          </span>
          <span className="text-[11px] font-semibold text-cream-100">수법</span>
          <span className="text-[9.5px] text-cream-300/40">
            {TECHNIQUES.filter((t) => !isEliminated(state, 'technique', t.id)).length}개 남음
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1">
          {TECHNIQUES.map((t) => {
            const out = isEliminated(state, 'technique', t.id);
            const active = techniqueId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                data-pick="technique"
                disabled={out || left === 0}
                onClick={() => onPickTechnique(t.id)}
                aria-pressed={active}
                aria-label={`수법 ${t.name}`}
                className={`relative flex min-w-0 flex-col items-center gap-0.5 rounded-lg border px-0.5 py-1.5 transition ${
                  out
                    ? 'cursor-not-allowed border-navy-700/60 bg-navy-900/50 opacity-45'
                    : active
                      ? 'border-gold-400 bg-gold-500/15 shadow-[0_0_0_1px_rgba(217,178,94,0.35)]'
                      : 'border-navy-600/70 bg-navy-850/70 hover:border-gold-500/40'
                }`}
              >
                <span className={`text-[13px] leading-none ${out ? 'grayscale' : ''}`}>{t.icon}</span>
                <span
                  className={`max-w-full truncate text-[10px] font-medium leading-tight ${
                    out ? 'text-cream-300/50 line-through' : active ? 'text-gold-200' : 'text-cream-100'
                  }`}
                >
                  {t.short}
                </span>
                {out && <span className="absolute right-0.5 top-0.5 text-[9px] text-crimson-400">✕</span>}
              </button>
            );
          })}
        </div>
        {techniqueId && (
          <p className="mt-1 line-clamp-2 text-[9.5px] leading-snug text-cream-300/45">
            {TECHNIQUES.find((t) => t.id === techniqueId)?.detail}
          </p>
        )}
      </div>

      <div className="rounded-lg border border-navy-600/60 bg-navy-900/70 p-2">
        <div className="flex items-center justify-between gap-1 text-[10px]">
          <p className="min-w-0 truncate text-cream-100">
            {suspectId ? (
              <span className="text-gold-200">{SUSPECTS.find((s) => s.id === suspectId)?.name}</span>
            ) : (
              <span className="text-cream-300/30">용의자</span>
            )}
            <span className="mx-0.5 text-cream-300/25">×</span>
            {techniqueId ? (
              <span className="text-gold-200">{TECHNIQUES.find((t) => t.id === techniqueId)?.short}</span>
            ) : (
              <span className="text-cream-300/30">수법</span>
            )}
            <span className="mx-0.5 text-cream-300/25">@</span>
            <span className="text-jade-300">{place.name}</span>
          </p>
        </div>
        <button
          type="button"
          data-ask="1"
          disabled={!ready}
          onClick={onAsk}
          className={`mt-1.5 w-full rounded-lg px-3 py-2 text-[13px] font-semibold transition ${
            ready
              ? 'border border-gold-400/60 bg-gradient-to-b from-gold-300 to-gold-500 text-[#241a06] active:scale-[0.995]'
              : 'cursor-not-allowed border border-navy-600/70 bg-navy-800 text-cream-300/35'
          }`}
        >
          🔎 심문하기
        </button>
        {left === 0 && (
          <p className="mt-1.5 text-center text-[10px] text-cream-300/50">
            심문을 모두 썼습니다. 아래 <span className="text-gold-300">턴 넘기기</span>로 넘기세요.
          </p>
        )}
      </div>

      <p className="text-[9.5px] leading-relaxed text-cream-300/35">
        증인이 세 조합 중 하나를 반박하는 카드 1장을 보여 줍니다. 아무도 반박하지 못하면 세 가지 모두 정답입니다.
      </p>
    </div>
  );
}
