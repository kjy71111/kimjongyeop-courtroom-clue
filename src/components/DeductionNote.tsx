import { DIM_ICON, PLACES, SUSPECTS, TECHNIQUES } from '../game/data.ts';
import {
  hasSolved,
  isEliminated,
  eliminatedManualOnly,
  remainingCandidates,
  type GameState,
} from '../game/logic.ts';

function Row({
  label,
  sub,
  icon,
  auto,
  manual,
  onToggle,
}: {
  label: string;
  sub?: string;
  icon?: string;
  auto: boolean;
  manual: boolean;
  onToggle: () => void;
}) {
  const out = auto || manual;
  return (
    <button
      type="button"
      onClick={auto ? undefined : onToggle}
      disabled={auto}
      title={auto ? '증언으로 확인된 제외 항목입니다' : '눌러서 수동 메모를 바꿉니다'}
      className={`flex w-full min-w-0 items-center gap-1.5 rounded-md border px-1.5 py-1 text-left transition ${
        auto
          ? 'cursor-default border-crimson-500/25 bg-crimson-950/40'
          : manual
            ? 'border-navy-500/70 border-dashed bg-navy-800/50'
            : 'border-navy-600/50 bg-navy-900/40 hover:border-gold-500/35'
      }`}
    >
      {icon && <span className={`shrink-0 text-[11px] ${out ? 'opacity-40 grayscale' : ''}`}>{icon}</span>}
      <span className="min-w-0 flex-1">
        <span
          className={`block truncate text-[11px] font-medium ${
            auto ? 'text-cream-300/45 line-through' : manual ? 'text-cream-200/55 line-through' : 'text-cream-100'
          }`}
        >
          {label}
        </span>
        {sub && <span className="block truncate text-[8.5px] leading-tight text-cream-300/30">{sub}</span>}
      </span>
      <span
        className={`w-4 shrink-0 text-center text-[11px] font-bold ${
          auto ? 'text-crimson-400' : manual ? 'text-cream-300/50' : 'text-cream-300/20'
        }`}
      >
        {auto ? '✕' : manual ? '✕' : '?'}
      </span>
    </button>
  );
}

export default function DeductionNote({
  state,
  onToggle,
}: {
  state: GameState;
  onToggle: (dim: 'suspect' | 'technique' | 'location', id: string) => void;
}) {
  const leftS = remainingCandidates(state, 'suspect', SUSPECTS).length;
  const leftT = remainingCandidates(state, 'technique', TECHNIQUES).length;
  const leftP = remainingCandidates(state, 'location', PLACES).length;
  const solved = hasSolved(state);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] tracking-wide text-cream-300/45">추리 노트 · 확정 제외 표시</p>
          <p className="text-[12px] text-cream-100">
            남은 후보 <span className="text-gold-200">{leftS}</span>명 ·{' '}
            <span className="text-gold-200">{leftT}</span>수법 ·{' '}
            <span className="text-gold-200">{leftP}</span>장소
          </p>
        </div>
        <div className="shrink-0 rounded-lg border border-navy-600/60 bg-navy-900/70 px-2 py-1 text-center">
          <p className="text-[9px] text-cream-300/40">확인 카드</p>
          <p className="tabular text-[13px] font-semibold text-gold-200">{state.known.length}/16</p>
        </div>
      </div>

      {solved && (
        <div className="animate-pop rounded-lg border border-gold-400/50 bg-gold-500/10 px-3 py-2 text-[11px] leading-relaxed text-gold-100">
          🎯 세 항목이 각각 하나씩만 남았습니다. 이제 <span className="font-semibold">「이의 있습니다!」</span>
          로 지목할 수 있습니다.
        </div>
      )}

      <div>
        <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold tracking-wide text-cream-300/55">
          <span>{DIM_ICON.suspect}</span> 용의자
        </p>
        <div className="grid grid-cols-2 gap-1">
          {SUSPECTS.map((s) => (
            <Row
              key={s.id}
              label={s.name}
              sub={s.role}
              icon={s.glyph}
              auto={isEliminated(state, 'suspect', s.id) && !eliminatedManualOnly(state, 'suspect', s.id)}
              manual={eliminatedManualOnly(state, 'suspect', s.id)}
              onToggle={() => onToggle('suspect', s.id)}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold tracking-wide text-cream-300/55">
          <span>{DIM_ICON.technique}</span> 수법
        </p>
        <div className="grid grid-cols-2 gap-1">
          {TECHNIQUES.map((t) => (
            <Row
              key={t.id}
              label={t.name}
              icon={t.icon}
              auto={isEliminated(state, 'technique', t.id) && !eliminatedManualOnly(state, 'technique', t.id)}
              manual={eliminatedManualOnly(state, 'technique', t.id)}
              onToggle={() => onToggle('technique', t.id)}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold tracking-wide text-cream-300/55">
          <span>{DIM_ICON.location}</span> 장소
        </p>
        <div className="grid grid-cols-2 gap-1">
          {PLACES.map((p) => (
            <Row
              key={p.id}
              label={p.name}
              icon={p.icon}
              auto={isEliminated(state, 'location', p.id) && !eliminatedManualOnly(state, 'location', p.id)}
              manual={eliminatedManualOnly(state, 'location', p.id)}
              onToggle={() => onToggle('location', p.id)}
            />
          ))}
        </div>
      </div>

      <p className="text-[10px] leading-relaxed text-cream-300/35">
        <span className="text-crimson-400">✕</span> 진한 표시는 증언으로 확정된 제외입니다. 나머지 항목을
        누르면 직접 메모(점선 ✕)를 남길 수 있습니다.
      </p>
    </div>
  );
}
