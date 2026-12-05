import { useEffect, useState } from 'react';

/* 모든 프로그램 공통 집계(방문·내려받기 횟수)에서 이 게임의 숫자를 읽어 옵니다.
   개인정보 없이 '사이트·날짜·종류별 횟수'만 쌓이며, 실패하면 아무것도 그리지 않습니다. */
const SB_URL = 'https://emgsfdnnuzbyoknpthmi.supabase.co';
const SB_KEY = 'sb_publishable_dz0a1MCu6fh5H7N1RyllEw_um8ZZuYh';
const SITE = 'courtroom';

type Counts = { visit?: number; pdf?: number; apk?: number };

function kstDay(): string {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

function rpc(name: string, body: Record<string, unknown>) {
  return fetch(`${SB_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: SB_KEY,
      Authorization: `Bearer ${SB_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    keepalive: true,
  }).then((r) => (r.ok ? r.json() : null));
}

/** 내려받기 단추를 눌렀을 때 한 번 셉니다. */
export function countDownload(kind: 'pdf' | 'apk') {
  void rpc('site_stat_hit', { p_site: SITE, p_kind: kind }).catch(() => {});
}

const KEY_DAY = 'courtroom:visit-day';

export function SiteStatsLine() {
  const [total, setTotal] = useState<Counts | null>(null);
  const [today, setToday] = useState<Counts | null>(null);

  useEffect(() => {
    let alive = true;
    // 방문은 브라우저마다 하루 한 번만 셉니다.
    let seen = '';
    try {
      seen = window.localStorage.getItem(KEY_DAY) ?? '';
    } catch {
      seen = '';
    }
    const day = kstDay();
    const first = seen !== day;
    if (first) {
      void rpc('site_stat_hit', { p_site: SITE, p_kind: 'visit' }).catch(() => {});
      try {
        window.localStorage.setItem(KEY_DAY, day);
      } catch {
        /* 저장이 막혀도 숫자는 보여 줍니다 */
      }
    }
    void rpc('site_stats', { p_site: SITE })
      .then((data) => {
        if (!alive || !data) return;
        setTotal(data.total ?? {});
        setToday(data.today ?? {});
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!total) return null;
  const n = (v?: number) => (Number(v) || 0).toLocaleString('ko-KR');

  return (
    <p className="mt-3 text-center text-[10.5px] leading-relaxed text-cream-300/40">
      오늘 방문 <b className="font-semibold text-cream-200/80">{n(today?.visit)}</b>명 · 누적 방문{' '}
      <b className="font-semibold text-cream-200/80">{n(total.visit)}</b>명
      <br className="sm:hidden" /> · 설명서 PDF <b className="font-semibold text-cream-200/80">{n(total.pdf)}</b>회 ·
      앱(APK) <b className="font-semibold text-cream-200/80">{n(total.apk)}</b>회 내려받음
    </p>
  );
}
