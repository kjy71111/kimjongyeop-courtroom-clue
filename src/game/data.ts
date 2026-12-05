/* ------------------------------------------------------------------
 * 「이의 있음!」 법정 추리 보드 — 게임 데이터
 * 모든 인물·장소·사건은 창작입니다. 실제 사건·인물과 무관합니다.
 * ------------------------------------------------------------------ */

export type Dimension = 'suspect' | 'technique' | 'location';

export interface Suspect {
  id: string;
  name: string;
  role: string;
  motive: string;
  /** 아바타 배경색 */
  tone: string;
  /** 아바타 한 글자 */
  glyph: string;
}

export interface Technique {
  id: string;
  name: string;
  /** 칩에 쓰는 짧은 이름 */
  short: string;
  icon: string;
  detail: string;
}

export interface Place {
  id: string;
  name: string;
  icon: string;
  /** 한 줄 설명 */
  detail: string;
}

export interface Theme {
  id: string;
  title: string;
  icon: string;
  tagline: string;
  victim: string;
  intro: string;
  /** 사건 전말 도입 한 줄 */
  clueLine: string;
  /** 정답일 때 전말 마무리 */
  resolve: string;
}

export interface Card {
  /** 예: suspect:seo-jihu */
  id: string;
  dim: Dimension;
  refId: string;
  label: string;
}

export interface Solution {
  suspectId: string;
  techniqueId: string;
  locationId: string;
}

export const SUSPECTS: Suspect[] = [
  {
    id: 'seo-jihu',
    name: '서지후',
    role: '대표 비서',
    motive: '비밀 유지 서약서에 서명을 요구받고 있었다',
    tone: '#2a6f7d',
    glyph: '서',
  },
  {
    id: 'mun-sera',
    name: '문세라',
    role: '회계 담당',
    motive: '장부의 빈틈이 감사 직전에 발각될 상황이었다',
    tone: '#7a4b8f',
    glyph: '문',
  },
  {
    id: 'baek-dohyeon',
    name: '백도현',
    role: '유산 상속인',
    motive: '상속 순위에서 한 칸 밀려 있던 사람이었다',
    tone: '#8a5a2b',
    glyph: '백',
  },
  {
    id: 'ha-eunchae',
    name: '하은채',
    role: '기록 보관원',
    motive: '무단 열람이 적발되어 해고 통보를 받은 직후였다',
    tone: '#456a45',
    glyph: '하',
  },
  {
    id: 'ju-taesan',
    name: '주태산',
    role: '경비 반장',
    motive: '오래전 부탁을 정중히 거절당한 기억이 있었다',
    tone: '#8c3f4d',
    glyph: '주',
  },
];

export const TECHNIQUES: Technique[] = [
  {
    id: 'forge',
    name: '위조 서명',
    short: '위조서명',
    icon: '🖋️',
    detail: '서명과 날인을 정교하게 그려 넣어 문서의 주인을 바꾸는 수법',
  },
  {
    id: 'drug',
    name: '수면제가 든 커피',
    short: '수면제',
    icon: '☕',
    detail: '잠을 부르는 약을 음료에 섞어 기억을 흐리게 만드는 수법',
  },
  {
    id: 'lock',
    name: '잠금장치 조작',
    short: '잠금장치',
    icon: '🔓',
    detail: '안쪽에서 잠근 것처럼 보이게 만드는 밀실 위장',
  },
  {
    id: 'wire',
    name: '배선 절단',
    short: '배선절단',
    icon: '⚡',
    detail: '전등과 콘센트의 배선을 손봐 감전 사고로 위장하는 수법',
  },
  {
    id: 'blunt',
    name: '동상 둔기',
    short: '동상',
    icon: '🏆',
    detail: '무게가 있는 상패나 동상으로 한 번에 힘을 가하는 수법',
  },
];

/* 보드판 순서 = 이동 순서 (시계 방향 한 바퀴) */
export const PLACES: Place[] = [
  {
    id: 'ceo',
    name: '대표실',
    icon: '🚪',
    detail: '안쪽에서 잠글 수 있는 문과 두꺼운 카펫이 있는 집무실',
  },
  {
    id: 'meeting',
    name: '회의실',
    icon: '🪑',
    detail: '긴 탁자와 화이트보드, 그리고 벽시계가 멈춰 있는 방',
  },
  {
    id: 'record',
    name: '기록보관실',
    icon: '🗄️',
    detail: '서류가 층층이 쌓여 있고 출입 기록이 종이로만 남는 방',
  },
  {
    id: 'lobby',
    name: '법정 대기실',
    icon: '⚖️',
    detail: '증인이 호출을 기다리는 의자 네 개와 낡은 정수기',
  },
  {
    id: 'rooftop',
    name: '옥상 테라스',
    icon: '🌙',
    detail: '난간 너머로 도시가 보이고, 밤에는 바람 소리가 모든 것을 덮는 곳',
  },
  {
    id: 'parking',
    name: '지하주차장',
    icon: '🅿️',
    detail: '나가는 문이 하나뿐이고, 11시가 넘으면 조명이 절반 꺼지는 곳',
  },
];

/** 3×2 보드판에 그리는 순서(뱀처럼 한 바퀴) */
export const BOARD_LAYOUT = [0, 1, 2, 5, 4, 3];

export const THEMES: Theme[] = [
  {
    id: 'inheritance',
    title: '유산 상속자의 밀실',
    icon: '🕯️',
    tagline: '잠긴 문 너머, 서명이 끝난 유언장',
    victim: '고(故) 백만석 회장',
    intro:
      '유언장에 서명한 날 밤, 백만석 회장이 집무실 안에서 숨진 채 발견되었다. 문은 안쪽에서 잠겨 있었고 책상 위에는 서명이 끝난 유언장이 놓여 있었다. 경찰은 밀실 살해로 보고, 로펌의 조력 변호사인 당신에게 48시간을 주었다.',
    clueLine: '봉인된 사건 파일에는 세 가지가 적혀 있다. 누가, 어떻게, 어디서.',
    resolve: '유언장이 공개된 날, 봉인되었던 사건 파일이 천천히 열렸다.',
  },
  {
    id: 'contract',
    title: '사라진 계약서 원본',
    icon: '📜',
    tagline: '원본이 없으면 계약도 없다',
    victim: '계약 상대측 대표 정무열',
    intro:
      '수백억 규모 계약의 서명식이 끝난 다음 날, 계약서 원본이 감쪽같이 사라졌다. 원본이 없으면 계약은 무효가 된다. 서명식에 참석했던 사람 중 한 명이 그 종이를 감추고 있다. 당신은 서명식이 열렸던 사무실로 다시 들어섰다.',
    clueLine: '사라진 것은 종이 한 장이지만, 남은 것은 세 가지 단서다.',
    resolve: '계약서 원본이 발견된 날, 숨겨 두었던 사람의 이름도 함께 드러났다.',
  },
  {
    id: 'parking',
    title: '밤 11시, 로펌 주차장의 목격자',
    icon: '🌃',
    tagline: '조명이 꺼진 7분',
    victim: '증인 이만호',
    intro:
      '재판을 사흘 앞두고 결정적 증인이 지하주차장에서 사라졌다. 밤 11시 정각, 주차장 조명이 꺼진 사이 세 개의 그림자가 움직였다. 경찰은 목격자를 찾지 못했고, 당신은 그 밤의 동선을 하나씩 되짚어야 한다.',
    clueLine: '어둠 속에서도 기록은 남는다. 누가, 어떻게, 어디서.',
    resolve: '주차장 조명이 다시 켜진 날, 그 밤의 그림자가 이름을 얻었다.',
  },
  {
    id: 'perjury',
    title: '법정 대기실의 세 번째 증언',
    icon: '🗣️',
    tagline: '증언대에 서기 전에 사라진 사람',
    victim: '증인 조성한',
    intro:
      '결정적 증인이 증언대에 서기 직전, 법정 대기실에서 의식을 잃은 채 발견되었다. 손에는 자기 이름이 적힌 증언 요지서가 쥐어져 있었다. 재판은 하루 연기되었고, 당신에게는 그 하루가 전부다.',
    clueLine: '증언은 사람의 입에서 나오지만, 흔적은 방에 남는다.',
    resolve: '연기되었던 재판이 다시 열린 날, 비어 있던 증언대에 진실이 섰다.',
  },
  {
    id: 'rooftop',
    title: '옥상 테라스의 마지막 통화',
    icon: '📱',
    tagline: '끊긴 통화, 7분의 공백',
    victim: '탐사보도 기자 유하람',
    intro:
      '마지막 통화가 끊긴 지 7분 뒤, 기자가 옥상 테라스에서 사라졌다. 휴대폰은 난간 옆에 놓여 있었고, 통화 상대는 같은 건물 안에 있었다. 당신은 건물 안 여섯 개의 장소를 오가며 그 7분을 복원해야 한다.',
    clueLine: '통화 기록은 시간을 말하고, 사건 파일은 세 가지를 말한다.',
    resolve: '마지막 통화가 복원된 날, 7분의 공백은 문장이 되었다.',
  },
];

export const SITE = {
  homeUrl: 'https://kimjongyeop-law.vercel.app/',
  homeLabel: '김종엽 변호사 법률 홈페이지',
  youtubeUrl: 'https://www.youtube.com/channel/UCt6xTVYvavZEbFdxDLAVP_Q',
  youtubeLabel: '유튜브 · 로툰',
  judgeGameUrl: 'https://kimjongyeop-judge-game.vercel.app/',
  judgeGameLabel: '판사 게임 「당신이 판사라면?」',
  noteUrl: 'https://kimsabu-note.vercel.app/',
  noteLabel: '김사부 노트 · 개인 메모장',
  programsUrl: 'https://kimjongyeop-law.vercel.app/programs',
  programsLabel: '전체 프로그램 11가지',
  repoUrl: 'https://github.com/kjy71111/kimjongyeop-courtroom-clue',
  apkUrl:
    'https://github.com/kjy71111/kimjongyeop-courtroom-clue/releases/download/v1.0.0/courtroom-clue-v1.0.0.apk',
  releaseUrl: 'https://github.com/kjy71111/kimjongyeop-courtroom-clue/releases/latest',
};

export const DIM_LABEL: Record<Dimension, string> = {
  suspect: '용의자',
  technique: '수법',
  location: '장소',
};

export const DIM_ICON: Record<Dimension, string> = {
  suspect: '👤',
  technique: '🧪',
  location: '📍',
};

export const suspectById = (id: string): Suspect =>
  SUSPECTS.find((s) => s.id === id) ?? SUSPECTS[0];

export const techniqueById = (id: string): Technique =>
  TECHNIQUES.find((t) => t.id === id) ?? TECHNIQUES[0];

export const placeById = (id: string): Place => PLACES.find((p) => p.id === id) ?? PLACES[0];

export const themeById = (id: string): Theme => THEMES.find((t) => t.id === id) ?? THEMES[0];

export const cardLabel = (dim: Dimension, refId: string): string => {
  if (dim === 'suspect') return suspectById(refId).name;
  if (dim === 'technique') return techniqueById(refId).name;
  return placeById(refId).name;
};
