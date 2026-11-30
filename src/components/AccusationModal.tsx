import { useState } from 'react';
import { PLACES, SUSPECTS, TECHNIQUES } from '../game/data.ts';
import { isEliminated, type GameState, type Guess } from '../game/logic.ts';
import { Modal } from './Modal.tsx';

function Option({
  label,
  icon,
  active,
  disabled,
  onClick,
}: {
  label: string;
  icon?: string;
  active: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={active}
      className={`flex min-w-0 items-center gap-1 rounded-md border px-1.5 py-1.5 text-left transition ${
        disabled
          ? 'cursor-not-allowed border-navy-700/60 bg-navy-900/40 opacity-40'
          : active
            ? 'border-gold-400 bg-gold-500/15'
            : 'border-navy-600/70 bg-navy-850/70 hover:border-gold-500/40'
      }`}
    >
      {icon && <span className="shrink-0 text-[11px]">{icon}</span>}
      <span
        className={`min-w-0 flex-1 truncate text-[11px] font-medium ${
          active ? 'text-gold-200' : disabled ? 'text-cream-300/40' : 'text-cream-100'
        }`}
      >
        {label}
      </span>
    </button>
  );
}

export default function AccusationModal({
  state,
  onClose,
  onAccuse,
}: {
  state: GameState;
  onClose: () => void;
  onAccuse: (guess: Guess) => void;
}) {
  const [suspectId, setSuspectId] = useState<string | null>(state.sealedFind?.suspectId ?? null);
  const [techniqueId, setTechniqueId] = useState<string | null>(state.sealedFind?.techniqueId ?? null);
  const [locationId, setLocationId] = useState<string | null>(state.sealedFind?.locationId ?? null);
  const [armed, setArmed] = useState(false);

  const ready = Boolean(suspectId && techniqueId && locationId);

  const submit = () => {
    if (!ready) return;
    if (!armed) {
      setArmed(true);
      return;
    }
    onAccuse({ suspectId: suspectId!, techniqueId: techniqueId!, locationId: locationId! });
  };

  return (
    <Modal onClose={onClose} labelledBy="accuse-title" wide>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 id="accuse-title" className="font-serif text-[17px] text-gold-100">
              최종 지목 · 이의 있습니다!
            </h2>
            <p className="mt-0.5 text-[10.5px] text-cream-300/50">
              지목은 단 한 번. 틀리면 재판은 검사의 것이 됩니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-navy-600/70 text-[12px] text-cream-300/60 hover:text-cream-100"
          >
            ✕
          </button>
        </div>

        <div className="mt-3 flex flex-col gap-2.5">
          <div>
            <p className="mb-1 text-[10px] font-semibold text-cream-300/60">👤 진범</p>
            <div className="grid grid-cols-3 gap-1">
              {SUSPECTS.map((s) => (
                <Option
                  key={s.id}
                  label={s.name}
                  icon={s.glyph}
                  active={suspectId === s.id}
                  disabled={isEliminated(state, 'suspect', s.id)}
                  onClick={() => {
                    setSuspectId(s.id);
                    setArmed(false);
                  }}
                />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1 text-[10px] font-semibold text-cream-300/60">🧪 수법</p>
            <div className="grid grid-cols-2 gap-1">
              {TECHNIQUES.map((t) => (
                <Option
                  key={t.id}
                  label={t.name}
                  icon={t.icon}
                  active={techniqueId === t.id}
                  disabled={isEliminated(state, 'technique', t.id)}
                  onClick={() => {
                    setTechniqueId(t.id);
                    setArmed(false);
                  }}
                />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1 text-[10px] font-semibold text-cream-300/60">📍 장소</p>
            <div className="grid grid-cols-2 gap-1">
              {PLACES.map((p) => (
                <Option
                  key={p.id}
                  label={p.name}
                  icon={p.icon}
                  active={locationId === p.id}
                  disabled={isEliminated(state, 'location', p.id)}
                  onClick={() => {
                    setLocationId(p.id);
                    setArmed(false);
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-lg border border-navy-600/60 bg-navy-900/60 px-3 py-2">
          <p className="text-[10px] text-cream-300/45">당신의 지목</p>
          <p className="mt-0.5 text-[12px] text-cream-100">
            {suspectId ? SUSPECTS.find((s) => s.id === suspectId)?.name : '—'}
            <span className="mx-1 text-cream-300/30">·</span>
            {techniqueId ? TECHNIQUES.find((t) => t.id === techniqueId)?.name : '—'}
            <span className="mx-1 text-cream-300/30">·</span>
            {locationId ? PLACES.find((p) => p.id === locationId)?.name : '—'}
          </p>
        </div>

        <button
          type="button"
          data-confirm="1"
          disabled={!ready}
          onClick={submit}
          className={`mt-3 w-full rounded-lg border px-4 py-3 text-[15px] font-bold transition ${
            ready
              ? armed
                ? 'animate-pop border-crimson-400 bg-gradient-to-b from-crimson-400 to-crimson-600 text-gold-50'
                : 'border-crimson-400/70 bg-gradient-to-b from-crimson-500 to-crimson-600 text-gold-50 active:scale-[0.995]'
              : 'cursor-not-allowed border-navy-600/70 bg-navy-800 text-cream-300/35'
          }`}
        >
          {armed ? '한 번 더 누르면 지목합니다' : '이의 있습니다!'}
        </button>
        <p className="mt-2 text-center text-[10px] text-cream-300/40">
          {armed
            ? '지금 누르면 재판이 종결됩니다.'
            : ready
              ? '누르면 확인 단계가 한 번 더 있습니다.'
              : '세 항목을 모두 선택하세요.'}
        </p>
      </div>
    </Modal>
  );
}
