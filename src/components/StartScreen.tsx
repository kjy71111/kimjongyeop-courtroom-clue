import { useState } from 'react';
import { SITE, THEMES } from '../game/data.ts';
import { isNativeApp } from '../lib/platform.ts';
import { Logo, Pill, SiteLinks } from './ui.tsx';
import { Modal } from './Modal.tsx';
import GuideContent from './GuideContent.tsx';
import { countDownload, SiteStatsLine } from './SiteStats.tsx';

const RULES = [
  {
    step: '01',
    title: '주사위로 장소를 옮긴다',
    body: '여섯 개의 장소가 한 바퀴 도는 보드판. 굴린 눈금만큼 이동해 심문할 장소를 정합니다.',
    icon: '🎲',
  },
  {
    step: '02',
    title: '용의자 × 수법으로 심문한다',
    body: '도착한 장소에서 용의자와 수법을 조합해 심문하면, 증인이 모순되는 기록 카드 1장을 내밉니다.',
    icon: '🔎',
  },
  {
    step: '03',
    title: '검사보다 먼저 지목한다',
    body: '소거법으로 세 가지를 좁힌 뒤 「이의 있습니다!」를 외칩니다. 검사 추리도 100% 전에 끝내야 합니다.',
    icon: '⚖️',
  },
];

export interface BestRecord {
  rounds: number;
  grade: string;
  date: string;
}

export default function StartScreen({
  onStart,
  best,
}: {
  onStart: () => void;
  best: BestRecord | null;
}) {
  const [guide, setGuide] = useState(false);
  // 앱(WebView) 안에서는 로컬 PDF를 열 수 없어 설명서 모달만 노출한다.
  const native = isNativeApp();

  return (
    <div className="court-bg min-h-[100dvh] w-full">
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-3xl flex-col px-4 pt-8 pb-6 sm:px-6 sm:pt-12">
        <div className="animate-rise">
          <Logo />
        </div>

        <p className="animate-rise mt-4 text-center text-[13px] leading-relaxed text-cream-200/75">
          소거법으로 진범을 좁히고, 마지막에 <span className="text-gold-200">「이의 있습니다!」</span>를 외치는
          <br className="hidden sm:block" /> 1인용 AI 대전 법정 추리 보드게임
        </p>

        <div className="animate-rise mt-5 flex flex-wrap justify-center gap-1.5">
          <Pill tone="gold">🕯️ 5가지 창작 사건</Pill>
          <Pill tone="slate">🎲 매 판 랜덤 범인</Pill>
          <Pill tone="slate">⏱ 3~5분</Pill>
          <Pill tone="jade">설치 없이 웹에서</Pill>
        </div>

        <div className="animate-rise mt-6 grid gap-2 sm:grid-cols-3">
          {RULES.map((r) => (
            <div
              key={r.step}
              className="rounded-xl border border-navy-600/60 bg-navy-850/70 p-3.5 shadow-[0_1px_0_0_rgba(217,178,94,0.08)_inset]"
            >
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-md bg-gold-500/12 text-[13px]">
                  {r.icon}
                </span>
                <span className="font-serif text-[11px] tracking-widest text-gold-400">{r.step}</span>
              </div>
              <h3 className="mt-2 text-[13px] font-semibold text-cream-100">{r.title}</h3>
              <p className="mt-1 text-[11.5px] leading-relaxed text-cream-300/60">{r.body}</p>
            </div>
          ))}
        </div>

        <div className="paper-bg animate-rise mt-5 rounded-xl p-4 text-ink-900 shadow-lg">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-serif text-[15px] text-[#241a06]">수록된 창작 사건</h2>
            <span className="text-[10px] tracking-wide text-[#7a6a45]">매 판 범인·수법·장소가 달라집니다</span>
          </div>
          <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
            {THEMES.map((t) => (
              <li key={t.id} className="flex min-w-0 items-center gap-2">
                <span className="text-[13px]">{t.icon}</span>
                <span className="truncate text-[12px] font-medium text-[#3a2f18]">{t.title}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-[#d9cda9] pt-2.5 text-[10.5px] leading-relaxed text-[#6d5c36]">
            모든 인물·사건은 창작입니다. 실제 사건·인물과 무관하며, 시중 보드게임의 이름·그림·문구를 쓰지 않은
            오리지널 게임입니다.
          </p>
        </div>

        <div className="animate-rise mt-6 flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={onStart}
            className="group relative w-full max-w-sm overflow-hidden rounded-xl border border-gold-400/60 bg-gradient-to-b from-gold-300 to-gold-500 px-6 py-4 text-center shadow-[0_10px_30px_-12px_rgba(217,178,94,0.6)] transition active:scale-[0.99]"
          >
            <span className="font-serif text-[17px] tracking-tight text-[#241a06]">사건 개시</span>
            <span className="ml-2 text-[11px] text-[#4a3a12]">새 사건 파일 열기 →</span>
          </button>
          <div className="flex w-full max-w-sm items-stretch gap-2">
            <button
              type="button"
              onClick={() => setGuide(true)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-navy-600/70 bg-navy-800/70 px-3 py-2 text-[11.5px] font-medium text-cream-200/85 transition hover:border-gold-500/40 hover:text-cream-50"
            >
              <span>📖</span> 게임 설명서 · 1분
            </button>
            {!native && (
              <a
                href="/guide.pdf"
                target="_blank"
                rel="noreferrer"
                onClick={() => countDownload('pdf')}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-navy-600/70 bg-navy-800/70 px-3 py-2 text-[11.5px] font-medium text-cream-200/85 transition hover:border-gold-500/40 hover:text-cream-50"
              >
                <span>📄</span> PDF 설명서
              </a>
            )}
          </div>
          <a
            href={SITE.apkUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => countDownload('apk')}
            className="flex w-full max-w-sm items-center justify-center gap-2 rounded-lg border border-jade-500/45 bg-jade-500/10 px-3 py-2.5 text-[11.5px] font-medium text-jade-300 transition hover:border-jade-400/70 hover:bg-jade-500/15"
          >
            <span>📱</span>
            <span>안드로이드 앱(.apk) 받기</span>
            <span className="text-[10px] text-jade-300/60">인터넷 없이 실행</span>
          </a>
          <p className="text-[11px] text-cream-300/55">
            {best
              ? `최고 기록 · ${best.rounds}턴 만에 해결 (${best.grade}등급 · ${best.date})`
              : '첫 사건입니다. 주사위부터 굴려 보세요.'}
          </p>
        </div>

        <div className="animate-rise mt-auto pt-6">
          <SiteStatsLine />
          <p className="mt-3 mb-3.5 text-center text-[12px] font-medium tracking-[0.04em] text-gold-200/85">
            제작: 김종엽 변호사
          </p>
          <SiteLinks />
          <p className="mt-3 text-center text-[10.5px] leading-relaxed text-cream-300/35">
            ⚖️ {SITE.homeLabel} · 서울? 아니, 울산에서 만든 법정 게임
            <br />
            <a
              href={SITE.judgeGameUrl}
              target="_blank"
              rel="noreferrer"
              className="text-cream-300/50 underline decoration-dotted underline-offset-2 hover:text-gold-300"
            >
              {SITE.judgeGameLabel}
            </a>
            도 함께 즐겨 보세요.
          </p>
        </div>
      </div>

      {guide && (
        <Modal onClose={() => setGuide(false)} labelledBy="guide-title" size="lg">
          <GuideContent onClose={() => setGuide(false)} />
        </Modal>
      )}
    </div>
  );
}
