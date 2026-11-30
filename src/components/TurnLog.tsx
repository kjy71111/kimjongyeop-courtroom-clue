import { DIM_ICON } from '../game/data.ts';
import { knownCards, type GameState } from '../game/logic.ts';

export default function TurnLog({ state }: { state: GameState }) {
  const cards = knownCards(state).slice().reverse();
  const entries = state.log.slice().reverse();

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="text-[10px] tracking-wide text-cream-300/45">확보한 기록 카드</p>
        {cards.length === 0 ? (
          <p className="mt-1 rounded-md border border-dashed border-navy-600/60 px-2 py-3 text-center text-[11px] text-cream-300/35">
            아직 확보한 카드가 없습니다. 심문을 시작해 보세요.
          </p>
        ) : (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {cards.map((c) => (
              <span
                key={c.id}
                className="inline-flex items-center gap-1 rounded border border-navy-600/60 bg-navy-800/70 px-1.5 py-0.5 text-[10.5px] text-cream-200/85"
              >
                <span>{DIM_ICON[c.dim]}</span>
                <span className="line-through decoration-crimson-400/70">{c.label}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="min-h-0">
        <p className="text-[10px] tracking-wide text-cream-300/45">법정 기록 (최근 순)</p>
        <ol className="mt-1 flex flex-col gap-1">
          {entries.map((e) => (
            <li
              key={e.id}
              className={`flex gap-2 rounded-md border px-2 py-1.5 text-[11px] leading-snug ${
                e.kind === 'player'
                  ? 'border-jade-500/25 bg-jade-500/[0.07] text-cream-100'
                  : e.kind === 'rival'
                    ? 'border-crimson-500/25 bg-crimson-500/[0.07] text-cream-200/85'
                    : 'border-navy-600/50 bg-navy-900/50 text-cream-300/70'
              }`}
            >
              <span className="w-8 shrink-0 pt-px text-[9px] tabular text-cream-300/35">
                {e.round > 0 ? `${e.round}턴` : '개시'}
              </span>
              <span className="min-w-0 flex-1">{e.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
