import { DIM_ICON, DIM_LABEL, suspectById } from '../game/data.ts';
import type { Reveal } from '../game/logic.ts';
import { Modal } from './Modal.tsx';

export default function RevealModal({
  reveal,
  onClose,
}: {
  reveal: Reveal;
  onClose: () => void;
}) {
  const witness = reveal.witnessId ? suspectById(reveal.witnessId) : null;
  const sealed = reveal.kind === 'sealed';

  return (
    <Modal onClose={onClose} labelledBy="reveal-title">
      <div className="p-4">
        <div className="flex items-center justify-between">
          <h2 id="reveal-title" className="text-[11px] tracking-[0.18em] text-gold-400">
            {sealed ? '완전한 반론' : '증인 진술'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="grid h-7 w-7 place-items-center rounded-md border border-navy-600/70 text-[12px] text-cream-300/60 hover:text-cream-100"
          >
            ✕
          </button>
        </div>

        {witness && (
          <div className="mt-2 flex items-center gap-2">
            <span
              className="grid h-8 w-8 place-items-center rounded-full text-[12px] font-bold text-cream-50"
              style={{ backgroundColor: witness.tone }}
            >
              {witness.glyph}
            </span>
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-cream-50">{witness.name}</p>
              <p className="text-[10px] text-cream-300/45">{witness.role} · 증인석</p>
            </div>
          </div>
        )}

        <p className="mt-3 rounded-lg border border-navy-600/60 bg-navy-900/60 px-3 py-2.5 text-[12px] leading-relaxed text-cream-200/85">
          {reveal.line}
        </p>

        {sealed ? (
          <div className="animate-flip mt-3 rounded-xl border-2 border-gold-400/70 bg-[linear-gradient(160deg,#2a2109,#0f1526)] px-4 py-5 text-center">
            <p className="text-[10px] tracking-[0.2em] text-gold-400">OBJECTION · SEALED FILE</p>
            <p className="mt-2 font-serif text-[19px] leading-snug text-gold-100">
              이 조합을 반박할 기록이
              <br />
              존재하지 않습니다
            </p>
            <p className="mt-2 text-[11px] text-gold-200/70">
              증인 다섯 명의 카드 어디에도 걸리지 않았습니다.
            </p>
          </div>
        ) : (
          <div
            className="animate-flip mt-3 rounded-xl border-2 border-[#d9cda9] bg-cream-50 px-4 py-4 text-center shadow-[0_16px_30px_-20px_rgba(0,0,0,0.9)]"
            style={{ transformOrigin: 'center' }}
          >
            <p className="text-[9.5px] tracking-[0.2em] text-[#8a7440]">
              {DIM_ICON[reveal.card!.dim]} {DIM_LABEL[reveal.card!.dim]} 카드 · 기록 제외
            </p>
            <p className="mt-1.5 font-serif text-[22px] leading-tight text-[#241a06]">
              {reveal.card!.label}
            </p>
            <div className="mt-2 flex items-center justify-center gap-2">
              <span className="h-px w-6 bg-[#c9b98f]" />
              <span className="rotate-[-4deg] rounded border-2 border-crimson-500/70 px-2 py-0.5 text-[10px] font-bold tracking-widest text-crimson-600">
                사건에서 제외
              </span>
              <span className="h-px w-6 bg-[#c9b98f]" />
            </div>
            {reveal.stale && (
              <p className="mt-2 text-[9.5px] text-[#8a7440]">이미 확보한 카드입니다 (새 단서 없음)</p>
            )}
          </div>
        )}

        <p className="mt-3 text-[11px] leading-relaxed text-cream-200/70">{reveal.note}</p>

        <button
          type="button"
          onClick={onClose}
          className="mt-3.5 w-full rounded-lg border border-gold-400/60 bg-gradient-to-b from-gold-300 to-gold-500 px-4 py-2.5 text-[13px] font-semibold text-[#241a06] active:scale-[0.995]"
        >
          추리 노트에 기록
        </button>
      </div>
    </Modal>
  );
}
