import { BOARD_LAYOUT, PLACES } from '../game/data.ts';

export default function Board({
  playerPos,
  rivalPos,
  destination,
  moving,
}: {
  playerPos: number;
  rivalPos: number;
  destination: number | null;
  moving: boolean;
}) {
  return (
    <div className="relative">
      {/* 바깥 테두리 */}
      <div className="rounded-2xl border border-navy-600/70 bg-navy-900/60 p-2 shadow-[0_0_0_1px_rgba(217,178,94,0.08)_inset,0_18px_40px_-30px_rgba(0,0,0,0.9)] sm:p-2.5">
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {BOARD_LAYOUT.map((idx) => {
            const place = PLACES[idx];
            const isPlayer = playerPos === idx;
            const isRival = rivalPos === idx;
            const isDest = destination === idx;
            return (
              <div
                key={place.id}
                className={`relative flex min-h-[74px] min-w-0 flex-col justify-between overflow-hidden rounded-lg border px-1.5 py-1.5 transition-colors sm:min-h-[92px] sm:px-2 sm:py-2 lg:min-h-[134px] ${
                  isDest && moving ? 'tile-pulse' : ''
                } ${
                  isPlayer
                    ? 'border-jade-400/80 bg-[linear-gradient(160deg,rgba(53,169,154,0.22),rgba(16,26,47,0.9))]'
                    : isRival
                      ? 'border-rose-400/70 bg-[linear-gradient(160deg,rgba(239,138,155,0.16),rgba(16,26,47,0.9))]'
                      : 'border-navy-600/70 bg-[linear-gradient(160deg,rgba(37,57,92,0.55),rgba(10,17,32,0.85))]'
                } ${isDest && moving && !isPlayer ? 'border-gold-400/80' : ''}`}
              >
                <span className="absolute right-1 top-1 text-[8.5px] tabular text-cream-300/30">
                  {idx + 1}
                </span>
                <div className="min-w-0 pr-3">
                  <span className="text-[13px] leading-none sm:text-[15px] lg:text-[20px]">{place.icon}</span>
                  <p
                    className={`mt-1 truncate text-[10.5px] font-semibold leading-tight sm:text-[12px] lg:text-[14px] ${
                      isPlayer ? 'text-jade-300' : isRival ? 'text-rose-300' : 'text-cream-100/90'
                    }`}
                  >
                    {place.name}
                  </p>
                </div>
                <div className="flex items-end justify-between gap-1">
                  <div className="flex items-center gap-0.5">
                    {isPlayer && (
                      <span
                        key={`p-${playerPos}-${moving ? 'm' : 's'}`}
                        className={`token-hop grid h-[17px] w-[17px] place-items-center rounded-full border border-jade-300/70 bg-jade-500 text-[8.5px] font-bold text-navy-950 sm:h-[19px] sm:w-[19px] sm:text-[9.5px]`}
                        title="변호사(나)"
                      >
                        변
                      </span>
                    )}
                    {isRival && (
                      <span
                        key={`r-${rivalPos}`}
                        className="token-hop grid h-[17px] w-[17px] place-items-center rounded-full border border-rose-300/70 bg-rose-400 text-[8.5px] font-bold text-crimson-950 sm:h-[19px] sm:w-[19px] sm:text-[9.5px]"
                        title="검사(AI)"
                      >
                        검
                      </span>
                    )}
                  </div>
                  {isPlayer && (
                    <span className="rounded bg-jade-500/15 px-1 py-px text-[8px] leading-tight text-jade-300">
                      나
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-1.5 flex items-center justify-between px-0.5 text-[9.5px] text-cream-300/40">
        <span>↻ 여섯 장소를 한 바퀴 도는 보드판</span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-jade-400" /> 나
          <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-rose-400" /> 검사
        </span>
      </div>
    </div>
  );
}
