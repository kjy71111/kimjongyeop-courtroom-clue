import type { ReactNode } from 'react';
import { SITE } from '../game/data.ts';

export function GoldRule({ className = '' }: { className?: string }) {
  return <div className={`gold-rule h-px w-full ${className}`} />;
}

export function Pill({
  children,
  tone = 'gold',
  className = '',
}: {
  children: ReactNode;
  tone?: 'gold' | 'jade' | 'rose' | 'slate';
  className?: string;
}) {
  const tones: Record<string, string> = {
    gold: 'border-gold-500/40 bg-gold-500/10 text-gold-200',
    jade: 'border-jade-500/40 bg-jade-500/10 text-jade-300',
    rose: 'border-rose-400/40 bg-rose-400/10 text-rose-300',
    slate: 'border-navy-500/60 bg-navy-800/70 text-cream-200/80',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/** 「이의 있음!」 로고 — 시작·결과 화면 공용 */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? 'flex items-center gap-2.5' : 'flex flex-col items-center gap-3'}>
      <div className="relative">
        <div
          className={`relative grid place-items-center rounded-[10px] border-2 border-crimson-400/80 bg-crimson-600/15 ${
            compact ? 'h-10 w-10' : 'h-20 w-20 rotate-[-6deg] sm:h-24 sm:w-24'
          }`}
        >
          <span
            className={`font-serif text-crimson-400 ${compact ? 'text-lg' : 'text-3xl sm:text-4xl'} leading-none`}
          >
            이의
          </span>
          {!compact && (
            <span className="absolute -bottom-2 right-1 rounded-sm bg-crimson-500 px-1.5 py-0.5 text-[9px] font-bold tracking-widest text-gold-100">
              있음!
            </span>
          )}
        </div>
      </div>
      <div className={compact ? 'min-w-0' : 'text-center'}>
        <h1
          className={`font-serif tracking-tight text-gold-100 ${
            compact ? 'text-[15px] leading-tight' : 'text-2xl leading-tight sm:text-3xl'
          }`}
        >
          법정 추리 보드
        </h1>
        {!compact && (
          <p className="mt-1 text-[12px] tracking-[0.18em] text-gold-300/70">
            COURTROOM CLUE · 시범판
          </p>
        )}
      </div>
    </div>
  );
}

export function SiteLinks({ compact = false }: { compact?: boolean }) {
  const links = [
    { href: SITE.homeUrl, icon: '⚖️', label: SITE.homeLabel, sub: 'kimjongyeop-law' },
    { href: SITE.youtubeUrl, icon: '▶', label: SITE.youtubeLabel, sub: '판례를 그리다' },
    { href: SITE.noteUrl, icon: '📝', label: SITE.noteLabel, sub: '새로 나온 개인 메모장' },
    { href: SITE.programsUrl, icon: '🗂', label: SITE.programsLabel, sub: '만든 프로그램 모아 보기' },
  ];
  return (
    <div className={compact ? 'flex flex-wrap items-center gap-2' : 'grid gap-2 sm:grid-cols-2'}>
      {links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          target="_blank"
          rel="noreferrer"
          className="group flex min-w-0 items-center gap-2 rounded-lg border border-navy-600/70 bg-navy-800/60 px-3 py-2 text-left transition hover:border-gold-500/50 hover:bg-navy-700/60"
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-gold-500/15 text-[13px] text-gold-300">
            {l.icon}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[12px] font-medium text-cream-100">{l.label}</span>
            <span className="block truncate text-[10px] text-cream-300/50">{l.sub}</span>
          </span>
          <span className="ml-auto shrink-0 text-gold-400/60 transition group-hover:text-gold-300">
            ↗
          </span>
        </a>
      ))}
    </div>
  );
}

export function RivalMeter({
  value,
  compact = false,
}: {
  value: number;
  compact?: boolean;
}) {
  const pct = Math.max(0, Math.min(100, value));
  const danger = pct >= 75;
  return (
    <div className={compact ? 'min-w-0' : ''}>
      <div className="mb-1 flex items-center justify-between gap-2 text-[10px]">
        <span className="flex items-center gap-1 text-rose-300/90">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-rose-400" />
          검사 추리도
        </span>
        <span className={`tabular font-semibold ${danger ? 'text-rose-300' : 'text-cream-200/80'}`}>
          {pct}%
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-navy-700">
        <div
          className={`h-full rounded-full transition-all duration-700 ${
            danger ? 'bg-gradient-to-r from-rose-400 to-crimson-400' : 'bg-gradient-to-r from-crimson-600/80 to-rose-400'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
