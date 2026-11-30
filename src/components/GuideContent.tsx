import type { ReactNode } from 'react';
import { PLACES, SUSPECTS, TECHNIQUES } from '../game/data.ts';
import { MAX_ASKS, RIVAL_GOAL } from '../game/logic.ts';
import { isNativeApp } from '../lib/platform.ts';

const TOTAL_CARDS = SUSPECTS.length + TECHNIQUES.length + PLACES.length;

const TURN_STEPS = [
  {
    step: '1',
    icon: '🎲',
    title: '주사위를 굴린다',
    body: '하단 노란 버튼을 누릅니다. 나온 눈금(1~6)만큼 보드판을 시계 방향으로 이동해 여섯 장소 중 한 곳에 도착합니다.',
    hint: '버튼 · 🎲 주사위 굴리기',
  },
  {
    step: '2',
    icon: '🚪',
    title: '도착한 장소를 확인한다',
    body: '심문은 지금 서 있는 장소에서만 됩니다. 그 장소 이름이 곧 이번 심문의 ‘장소’ 후보입니다.',
    hint: '보드판의 내 말 · 초록 테두리',
  },
  {
    step: '3',
    icon: '🔎',
    title: '용의자 × 수법으로 심문한다',
    body: `용의자 1명과 수법 1개를 고르고 「심문하기」를 누릅니다. 한 턴에 최대 ${MAX_ASKS}회까지.`,
    hint: '탭 · 🔎 심문',
  },
  {
    step: '4',
    icon: '🗂️',
    title: '반박 카드 1장을 확인한다',
    body: '증인이 용의자·수법·장소 중 하나를 부정하는 기록 카드 1장을 내밉니다. 그 항목은 사건에서 제외됩니다.',
    hint: '자동으로 추리 노트에 ✕',
  },
];

function Step({ s, last = false }: { s: (typeof TURN_STEPS)[number]; last?: boolean }) {
  return (
    <li className="relative flex gap-2.5">
      {!last && <span className="absolute left-[13px] top-7 h-[calc(100%-12px)] w-px bg-gold-500/25" />}
      <span className="relative z-[1] grid h-[27px] w-[27px] shrink-0 place-items-center rounded-full border border-gold-500/50 bg-navy-850 text-[11px] font-bold text-gold-200">
        {s.step}
      </span>
      <div className="min-w-0 pb-3">
        <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-cream-50">
          <span className="text-[12px]">{s.icon}</span>
          {s.title}
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-cream-300/65">{s.body}</p>
        <p className="mt-1 inline-flex items-center gap-1 rounded border border-navy-600/60 bg-navy-900/70 px-1.5 py-0.5 text-[9.5px] text-cream-300/50">
          <span className="text-gold-400/80">화면</span> {s.hint}
        </p>
      </div>
    </li>
  );
}

function Tip({ no, title, children }: { no: string; title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-navy-600/60 bg-navy-900/50 p-2.5">
      <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-gold-100">
        <span className="grid h-[17px] w-[17px] place-items-center rounded bg-gold-500/20 text-[9.5px] text-gold-200">
          {no}
        </span>
        {title}
      </p>
      <p className="mt-1 text-[10.5px] leading-relaxed text-cream-300/65">{children}</p>
    </div>
  );
}

export default function GuideContent({ onClose }: { onClose?: () => void }) {
  return (
    <div className="flex flex-col" data-guide="1">
      {/* 머리말 */}
      <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-navy-700/70 bg-[#0c1526]/95 px-4 py-3 backdrop-blur-sm">
        <div className="min-w-0">
          <p className="text-[9px] tracking-[0.18em] text-gold-400/80">GAME GUIDE · 1분 가이드</p>
          <h2 id="guide-title" className="mt-0.5 font-serif text-[17px] leading-tight text-gold-100">
            「이의 있음!」 사용 설명서
          </h2>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="설명서 닫기"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-navy-600/70 text-[11px] text-cream-300/60 hover:text-cream-100"
          >
            ✕
          </button>
        )}
      </div>

      <div className="flex flex-col gap-4 px-4 py-3.5">
        {/* 목표 */}
        <section>
          <div className="rounded-xl border border-gold-500/40 bg-gold-500/[0.07] p-3">
            <p className="text-[9.5px] tracking-[0.14em] text-gold-300/85">게임 목표</p>
            <p className="mt-1 font-serif text-[13.5px] leading-relaxed text-pretty text-cream-50">
              봉인된 사건 파일 3장을 먼저 여는 쪽이 이깁니다.
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-pretty text-cream-300/70">
              누가 · 어떻게 · 어디서 — 세 가지를 모두 밝히고 「이의 있음!」으로 지목하면 승리합니다.
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {[
                { icon: '👤', label: '용의자', n: SUSPECTS.length },
                { icon: '🧪', label: '수법', n: TECHNIQUES.length },
                { icon: '📍', label: '장소', n: PLACES.length },
              ].map((d) => (
                <div
                  key={d.label}
                  className="rounded-md border border-gold-500/25 bg-navy-900/60 px-1.5 py-1 text-center"
                >
                  <p className="text-[11px]">
                    {d.icon} <span className="text-[10px] text-cream-200/80">{d.label}</span>
                  </p>
                  <p className="tabular text-[9px] text-cream-300/45">{d.n}가지 중 1개</p>
                </div>
              ))}
            </div>
            <div className="mt-2 grid gap-1 text-[10.5px] leading-snug">
              <p className="flex gap-1.5">
                <span className="shrink-0 rounded bg-jade-500/20 px-1 text-[9.5px] font-semibold text-jade-300">
                  승리
                </span>
                <span className="text-cream-200/75">세 가지를 모두 맞혀 「이의 있음!」 지목에 성공</span>
              </p>
              <p className="flex gap-1.5">
                <span className="shrink-0 rounded bg-rose-400/20 px-1 text-[9.5px] font-semibold text-rose-300">
                  패배
                </span>
                <span className="text-cream-200/75">
                  AI 검사 추리도 {RIVAL_GOAL}% 도달, 또는 지목이 틀림(즉시 역전패)
                </span>
              </p>
            </div>
          </div>
        </section>

        {/* 1턴 순서 */}
        <section>
          <h3 className="flex items-baseline justify-between gap-2">
            <span className="font-serif text-[13.5px] text-cream-50">1턴 진행 순서</span>
            <span className="text-[9.5px] text-cream-300/45">내 심문 {MAX_ASKS}회 → 턴 넘기기</span>
          </h3>
          <ol className="mt-2">
            {TURN_STEPS.map((s, i) => (
              <Step key={s.step} s={s} last={i === TURN_STEPS.length - 1} />
            ))}
          </ol>
          <div className="flex items-center gap-1.5 rounded-lg border border-crimson-500/30 bg-crimson-950/25 px-2.5 py-2">
            <span className="text-[12px]">⚖️</span>
            <p className="text-[10.5px] leading-relaxed text-cream-200/75">
              <b className="text-rose-300">▶ 턴 넘기기</b>를 누르면 검사 차례 — 검사 추리도가 오르고, 격턴마다
              검찰이 확보한 기록 1장이 공개됩니다.
            </p>
          </div>
        </section>

        {/* 소거법 노트 */}
        <section>
          <h3 className="flex items-baseline justify-between gap-2">
            <span className="font-serif text-[13.5px] text-cream-50">소거법 추리 노트</span>
            <span className="text-[9.5px] text-cream-300/45">🗒️ 탭 · 자동 정리의 핵심</span>
          </h3>
          <div className="mt-2 rounded-xl border border-navy-600/60 bg-navy-900/40 p-2.5">
            <div className="grid grid-cols-2 gap-1.5">
              {/* 자동 제외 */}
              <div className="flex items-center gap-1.5 rounded-md border border-crimson-500/25 bg-crimson-950/40 px-1.5 py-1">
                <span className="text-[10px] opacity-40 grayscale">서</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[10px] text-cream-300/45 line-through">서지후</span>
                  <span className="block truncate text-[8px] leading-tight text-cream-300/30">대표 비서</span>
                </span>
                <span className="text-[10px] font-bold text-crimson-400">✕</span>
              </div>
              {/* 수동 메모 */}
              <div className="flex items-center gap-1.5 rounded-md border border-navy-500/70 border-dashed bg-navy-800/50 px-1.5 py-1">
                <span className="text-[10px] opacity-40 grayscale">문</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[10px] text-cream-200/55 line-through">문세라</span>
                  <span className="block truncate text-[8px] leading-tight text-cream-300/30">회계 담당</span>
                </span>
                <span className="text-[10px] font-bold text-cream-300/50">✕</span>
              </div>
            </div>
            <dl className="mt-2 grid gap-1 text-[10.5px] leading-relaxed">
              <div className="flex gap-1.5">
                <dt className="shrink-0 font-semibold text-crimson-400">진한 ✕</dt>
                <dd className="text-cream-300/65">증언으로 확정된 제외. 내가 지울 수 없습니다.</dd>
              </div>
              <div className="flex gap-1.5">
                <dt className="shrink-0 font-semibold text-cream-200/60">점선 ✕</dt>
                <dd className="text-cream-300/65">
                  내가 누른 수동 메모. 다시 누르면 취소됩니다. 확신이 없으면 표시하지 마세요.
                </dd>
              </div>
              <div className="flex gap-1.5">
                <dt className="shrink-0 font-semibold text-cream-200/60">? 표시</dt>
                <dd className="text-cream-300/65">아직 후보. 남은 후보 수가 줄어드는 것을 보며 좁혀 갑니다.</dd>
              </div>
            </dl>
            <div className="mt-2 flex items-center gap-2 rounded-md border border-gold-500/25 bg-gold-500/[0.06] px-2 py-1.5">
              <div className="min-w-0 flex-1">
                <p className="text-[9.5px] text-cream-300/50">노트 위쪽에 항상 표시</p>
                <p className="text-[10.5px] text-cream-100">
                  남은 후보 <span className="text-gold-200">4명</span> ·{' '}
                  <span className="text-gold-200">3수법</span> · <span className="text-gold-200">5장소</span>
                </p>
              </div>
              <div className="shrink-0 rounded border border-navy-600/60 bg-navy-900/70 px-2 py-0.5 text-center">
                <p className="text-[8px] text-cream-300/40">확인 카드</p>
                <p className="tabular text-[11px] font-semibold text-gold-200">4/{TOTAL_CARDS}</p>
              </div>
            </div>
            <p className="mt-1.5 text-[9.5px] leading-relaxed text-cream-300/45">
              확인 카드 {TOTAL_CARDS}장 = 용의자 {SUSPECTS.length} + 수법 {TECHNIQUES.length} + 장소{' '}
              {PLACES.length}. 이 중 봉인된 3장을 뺀 {TOTAL_CARDS - 3}장이 증인 손에 있습니다. 세 항목이 각각
              하나만 남으면 🎯 배너가 뜨고, 바로 지목할 수 있습니다.
            </p>
          </div>
        </section>

        {/* 필승 팁 */}
        <section>
          <h3 className="font-serif text-[13.5px] text-cream-50">필승 핵심 팁</h3>
          <div className="mt-2 grid gap-1.5">
            <div className="rounded-lg border border-gold-400/50 bg-gold-500/[0.1] p-2.5">
              <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-gold-100">
                <span className="text-[12px]">🎯</span> 완전한 반론 — 가장 확실한 정답 신호
              </p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-cream-200/75">
                심문한 조합을 아무 증인도 반박하지 못하면, 용의자·수법·장소 세 가지가 모두 사건 파일과
                일치합니다. “증인석이 조용해졌습니다”가 뜨면 망설이지 말고 지목하세요.
              </p>
            </div>
            <Tip no="2" title="검사 추리도는 후반에 빨라집니다">
              처음엔 완만하지만 턴이 쌓일수록 오르는 폭이 커집니다. 75%를 넘으면 위험 신호. 격턴마다 공개되는
              ‘검찰 확보 기록’도 내 노트에 자동으로 반영되니 소거 단서로 함께 쓰세요.
            </Tip>
            <Tip no="3" title="심문은 장소까지 검증합니다">
              조합은 용의자·수법뿐 아니라 ‘지금 서 있는 장소’도 포함합니다. 의심되는 장소가 있다면 그곳으로
              이동해 심문해야 그 장소가 맞는지 확인할 수 있습니다.
            </Tip>
            <Tip no="4" title="「이의 있음!」은 한 번뿐">
              틀리면 그 자리에서 역전패입니다. ① 완전한 반론이 나왔거나 ② 세 항목이 각각 하나만 남았을 때
              누르세요.
            </Tip>
          </div>
        </section>

        <div className="rounded-lg border border-navy-600/50 bg-navy-900/40 px-2.5 py-2">
          <p className="text-[9.5px] leading-relaxed text-cream-300/40">
            모든 인물·사건은 창작입니다. 실제 사건·인물과 무관하며, 시중 보드게임의 이름·그림·문구를 쓰지 않은
            오리지널 게임입니다.
          </p>
          <p className="mt-1.5 border-t border-navy-600/40 pt-1.5 text-[10px] font-medium tracking-[0.04em] text-gold-200/75">
            제작: 김종엽 변호사
          </p>
        </div>
      </div>

      {/* 하단 버튼 */}
      <div className="sticky bottom-0 z-10 flex items-stretch gap-2 border-t border-navy-700/70 bg-[#0c1526]/95 px-4 py-3 backdrop-blur-sm">
        {!isNativeApp() && (
          <a
            href="/guide.pdf"
            target="_blank"
            rel="noreferrer"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-navy-500/70 bg-navy-800/80 px-3 py-2.5 text-[12px] font-semibold text-cream-100 transition hover:border-gold-500/40"
          >
            <span>📄</span> PDF 설명서 받기
          </a>
        )}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg border border-gold-400/60 bg-gradient-to-b from-gold-300 to-gold-500 px-3 py-2.5 text-[12.5px] font-semibold text-[#241a06]"
          >
            알겠습니다
          </button>
        )}
      </div>
    </div>
  );
}
