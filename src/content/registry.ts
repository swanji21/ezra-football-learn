// 세 모듈을 한곳에서: 경로, 학습 항목 목록(진도 계산), 문항 찾기(오답 노트).
import type { ModuleKey } from './types';
import { FIFA_CATS, FIFA_TERMS } from './fifa';
import { FOUL_CARDS, GLOSSARY, LAWS, LAWS_NEW, LAWS_QUIZ } from './laws';
import { COACH, EIGHT_QUIZ, FORMATIONS, GK_RULES, RULES } from './eight';
import type { QQuestion } from '../components/Quiz';
import { fifaQuestion, fixedQuestion } from '../lib/quiz';

export interface ModuleMeta {
  key: ModuleKey;
  path: string;
  title: string;
  tab: string;
  desc: string;
}
export const MODULES: ModuleMeta[] = [
  { key: 'fifa', path: '/fifa', title: 'FIFA 축구 언어 사전', tab: 'FIFA 용어', desc: 'FIFA Football Language·EFI 지표 용어와 전술판 그림' },
  { key: 'laws', path: '/laws', title: '축구 경기 규칙 2026/27', tab: '경기 규칙', desc: 'IFAB 17개 조항, 2026/27 변경, 공식 용어집' },
  { key: 'eight', path: '/8v8', title: '8인제 축구 가이드', tab: '8인제', desc: 'KFA 8인제 규칙, 골키퍼 특별 규정, 초등리그 운영' },
];
export const MODULE: Record<ModuleKey, ModuleMeta> = Object.fromEntries(MODULES.map((m) => [m.key, m])) as Record<ModuleKey, ModuleMeta>;

export interface LearnItem {
  id: string;
  /** 카드 제목(이어보기 표시) */
  title: string;
  /** 분류(섹션) id */
  sec: string;
}

/** 학습 항목 = 화면의 카드. 진도율의 분모이며 화면 순서와 같다. */
export const ITEMS: Record<ModuleKey, LearnItem[]> = {
  fifa: FIFA_CATS.flatMap((c) => FIFA_TERMS.filter((t) => t.cat === c.id).map((t) => ({ id: t.id, title: t.ko, sec: c.id }))),
  laws: [
    ...LAWS_NEW.map((n) => ({ id: n.id, title: n.title, sec: 'new' })),
    ...LAWS.map((l) => ({ id: l.id, title: l.title, sec: 'laws' })),
    ...FOUL_CARDS.map((c) => ({ id: c.id, title: c.title, sec: 'foul' })),
    ...GLOSSARY.map((g) => ({ id: g.id, title: g.ko, sec: 'gloss' })),
  ],
  eight: [
    ...RULES.map((r) => ({ id: r.id, title: r.title, sec: 'rules' })),
    ...GK_RULES.map((g) => ({ id: g.id, title: g.title, sec: 'gk' })),
    ...COACH.map((c) => ({ id: c.id, title: c.title, sec: 'coach' })),
    ...FORMATIONS.map((f) => ({ id: f.id, title: f.name, sec: 'form' })),
  ],
};
const IDS: Record<ModuleKey, Set<string>> = {
  fifa: new Set(ITEMS.fifa.map((i) => i.id)),
  laws: new Set(ITEMS.laws.map((i) => i.id)),
  eight: new Set(ITEMS.eight.map((i) => i.id)),
};
export const hasItem = (m: ModuleKey, id: string) => IDS[m].has(id);

/** 분류별 [학습한 수, 전체] */
export function sectionCount(m: ModuleKey, sec: string, done: Record<string, number>): [number, number] {
  const it = ITEMS[m].filter((i) => i.sec === sec);
  return [it.filter((i) => done[i.id]).length, it.length];
}

/** 모듈 진도: [학습한 수, 전체, 퍼센트] */
export function moduleCount(m: ModuleKey, done: Record<string, number>): [number, number, number] {
  const n = ITEMS[m].length;
  const d = ITEMS[m].filter((i) => done[i.id]).length;
  return [d, n, n ? Math.round((d / n) * 100) : 0];
}

/** 문항 id → 퀴즈 문항(오답 노트·다시 풀기). 없어진 문항이면 null */
export function questionById(m: ModuleKey, qid: string): QQuestion | null {
  if (m === 'fifa') {
    const t = FIFA_TERMS.find((x) => 'q-' + x.id === qid);
    return t ? fifaQuestion(t) : null;
  }
  const q = (m === 'laws' ? LAWS_QUIZ : EIGHT_QUIZ).find((x) => x.id === qid);
  return q ? fixedQuestion(q) : null;
}
