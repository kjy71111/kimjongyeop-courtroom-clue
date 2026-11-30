import { useEffect, useState } from 'react';
import { SITE, THEMES, themeById } from '../game/data.ts';
import { gradeOf, storyOf, type GameState } from '../game/logic.ts';
import { Logo, SiteLinks } from './ui.tsx';

export default function ResultScreen({
  state,
  isRecord,
  onRestart,
}: {
  state: GameState;
  isRecord: boolean;
  onRestart: () => void;
}) {
  const theme = themeById(state.themeId);
  const grade = gradeOf(state);
  const story = storyOf(state);
  const win = state.winner === 'player';
  const [toast, setToast] = useState<string | null>(null);
  const [flash, setFlash] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => setFlash(false), 1150);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const share = async () => {
    const text = win
      ? `「이의 있음!」 법정 추리 보드 — ${theme.title} 사건을 ${state.round}턴 만에 해결했습니다. (${grade.key}등급 · ${grade.title})`
      : `「이의 있음!」 법정 추리 보드 — ${theme.title} 사건, 이번엔 ${state.winner === 'rival' && state.endReason === 'accused-wrong' ? '지목이 빗나갔습니다' : '검사가 먼저 풀었습니다'}. (${grade.key}등급)`;
    const url = `${window.location.origin}/`;
    try {
      if (navigator.share) {
        await navigator.share({ title: '이의 있음! 법정 추리 보드', text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setToast('결과와 주소를 복사했습니다');
    } catch {
      setToast('공유를 취소했습니다');
    }
  };

  return (
    <div className="court-bg min-h-[100dvh] w-full">
      <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:py-10">
        <div className="flex items-center justify-between gap-3">
          <Logo compact />
          <span className="text-[10px] tracking-[0.16em] text-cream-300/40">CASE CLOSED?</span>
        </div>

        <div
          className={`animate-rise relative mt-4 overflow-hidden rounded-2xl border p-5 text-center ${
            win
              ? 'border-gold-400/50 bg-[linear-gradient(165deg,rgba(217,178,94,0.16),rgba(10,17,32,0.9))]'
              : 'border-crimson-500/50 bg-[linear-gradient(165deg,rgba(178,59,78,0.18),rgba(10,17,32,0.92))]'
          }`}
        >
          <p className="text-[10.5px] tracking-[0.2em] text-cream-300/50">{theme.icon} {theme.title}</p>
          <div className="stamp mx-auto mt-3 w-fit rotate-[-6deg] rounded-lg border-[3px] px-5 py-2">
            <span
              className={`font-serif text-[26px] leading-none tracking-tight ${
                win ? 'text-gold-300 border-gold-400' : 'text-crimson-400'
              }`}
              style={{ borderColor: win ? undefined : '#d1546a' }}
            >
              {win ? '사건 해결' : '역전패'}
            </span>
          </div>
          <p className="mt-3 text-[12.5px] leading-relaxed text-cream-200/80">
            {win
              ? '진범 · 수법 · 장소를 정확히 짚었습니다. 검사가 고개를 저었습니다.'
              : state.endReason === 'accused-wrong'
                ? '지목한 조합이 사건 파일과 어긋났습니다. 증인석의 기록이 더 정확했습니다.'
                : '검사가 먼저 사건 파일을 완성했습니다. 다음엔 더 빠르게 좁혀 보세요.'}
          </p>

          <div className="mx-auto mt-4 grid max-w-sm grid-cols-3 gap-2">
            <div className="rounded-lg border border-navy-600/60 bg-navy-900/60 px-1 py-2">
              <p className="text-[9px] text-cream-300/40">추리 등급</p>
              <p className="font-serif text-[20px] leading-tight text-gold-200">{grade.key}</p>
            </div>
            <div className="rounded-lg border border-navy-600/60 bg-navy-900/60 px-1 py-2">
              <p className="text-[9px] text-cream-300/40">소요 턴</p>
              <p className="tabular text-[20px] leading-tight text-cream-50">{state.round}</p>
            </div>
            <div className="rounded-lg border border-navy-600/60 bg-navy-900/60 px-1 py-2">
              <p className="text-[9px] text-cream-300/40">심문 횟수</p>
              <p className="tabular text-[20px] leading-tight text-cream-50">{state.asks}</p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-gold-200/85">
            {grade.key}등급 · {grade.title}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-cream-300/55">{grade.comment}</p>
          {isRecord && (
            <p className="mt-2 inline-block rounded-full border border-gold-400/40 bg-gold-500/10 px-2.5 py-0.5 text-[10px] text-gold-200">
              🏅 새 최고 기록 · {state.round}턴
            </p>
          )}
        </div>

        <div className="paper-bg animate-rise mt-3 rounded-2xl p-4 text-ink-900 shadow-xl sm:p-5">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-serif text-[16px] text-[#241a06]">{story.heading}</h2>
            <span className="shrink-0 text-[9.5px] tracking-wide text-[#7a6a45]">CASE FILE</span>
          </div>
          <p className="mt-2 text-[11.5px] leading-relaxed text-[#4a3c1e]">{theme.intro}</p>
          <div className="my-3 h-px bg-[#d9cda9]" />
          <ul className="flex flex-col gap-2">
            {story.paragraphs.map((p, i) => (
              <li key={i} className="flex gap-2 text-[12px] leading-relaxed text-[#332a14]">
                <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#e3d6b4] text-[9px] font-bold text-[#6b5a2e]">
                  {i + 1}
                </span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-lg border border-[#d9cda9] bg-[#f6f0e0] px-3 py-2">
            <span className="text-[10px] tracking-wide text-[#7a6a45]">사건 파일</span>
            <span className="text-[12px] font-semibold text-[#241a06]">{story.solutionLine}</span>
          </div>
          <p className="mt-2.5 text-[10px] leading-relaxed text-[#6d5c36]">
            확인한 기록 카드 {state.known.length}/16 · 이 사건은 창작이며 실제 사건·인물과 무관합니다.
          </p>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={onRestart}
            className="rounded-xl border border-gold-400/60 bg-gradient-to-b from-gold-300 to-gold-500 px-4 py-3 text-[14px] font-semibold text-[#241a06] active:scale-[0.995]"
          >
            새 사건 파일 열기 →
          </button>
          <button
            type="button"
            onClick={share}
            className="rounded-xl border border-navy-500/70 bg-navy-800/70 px-4 py-3 text-[14px] font-medium text-cream-100 hover:border-gold-500/40"
          >
            결과 공유하기
          </button>
        </div>

        <div className="mt-4">
          <SiteLinks />
        </div>

        <p className="mt-3 text-center text-[12px] font-medium tracking-[0.04em] text-gold-200/85">
          제작: 김종엽 변호사
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10.5px] text-cream-300/40">
          <a href={SITE.judgeGameUrl} target="_blank" rel="noreferrer" className="hover:text-gold-300">
            {SITE.judgeGameLabel} ↗
          </a>
          <span className="text-cream-300/20">|</span>
          <a href={SITE.repoUrl} target="_blank" rel="noreferrer" className="hover:text-gold-300">
            소스 코드 (GitHub) ↗
          </a>
          <span className="text-cream-300/20">|</span>
          <span>수록 사건 {THEMES.length}종 · 매 판 랜덤</span>
        </div>
      </div>

      {flash && (
        <div className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-crimson-950/70">
          <div className="stamp max-w-[86vw] rotate-[-7deg] rounded-xl border-[4px] border-crimson-400 bg-crimson-950/40 px-5 py-3 sm:px-8 sm:py-4">
            <span className="font-serif text-[26px] leading-none tracking-tight text-gold-100 sm:text-[46px]">
              이의 있습니다!
            </span>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-gold-400/40 bg-navy-800/95 px-4 py-2 text-[12px] text-gold-100 shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
