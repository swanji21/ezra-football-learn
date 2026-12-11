/** 학습 모듈 키 (Firestore 문서 이름과 같다) */
export type ModuleKey = 'fifa' | 'laws' | 'eight';

/* ---------- FIFA ---------- */
export interface FifaCat {
  id: string;
  title: string;
  lead: string;
  /** 분류 탭 이름 */
  nav: string;
}
export interface FifaTerm {
  id: string;
  cat: string;
  ko: string;
  en: string;
  def: string;
  /** 그림 키(diagrams/fifa.ts). 빈 문자열이면 그림 없음 */
  dg: string;
  /** FIFA가 이름만 공개한 항목 */
  nameOnly?: boolean;
}

/* ---------- 경기 규칙 ---------- */
export interface LawsNew {
  id: string;
  title: string;
  en: string;
  body: string;
  dg: string;
  /** 대회가 채택해야 적용 */
  opt?: boolean;
}
export interface Law {
  id: string;
  no: number;
  title: string;
  en: string;
  summary: string;
  points: string[];
  dg: string;
}
export interface Severity {
  ko: string;
  en: string;
  desc: string;
  result: string;
  color: string;
}
export interface GlossaryTerm {
  id: string;
  ko: string;
  en: string;
  def: string;
}
export interface LawsCard {
  id: string;
  title: string;
  en: string;
  /** 문단 또는 목록 */
  body: string | string[];
  dg: string;
}

/* ---------- 8인제 ---------- */
export interface StudyStat {
  label: string;
  k8: number;
  k11: number;
  unit: string;
}
export interface CompareRow {
  item: string;
  k8: string;
  k11: string;
  /** 11인제와 다른 항목 */
  diff: boolean;
}
export interface EightRule {
  id: string;
  no: number;
  title: string;
  summary: string;
  points: string[];
  dg: string;
}
export interface GkRule {
  id: string;
  title: string;
  en: string;
  body: string;
  /** 빈 문자열이면 '확인 필요' 항목 */
  dg: string;
}
export interface CoachRule {
  id: string;
  title: string;
  en: string;
  body: string;
}
export interface Formation {
  id: string;
  name: string;
  desc: string;
  pos: [number, number][];
}

/* ---------- 공통 ---------- */
/** 정해진 보기 퀴즈. a = 정답 보기 번호(0부터) */
export interface QuizItem {
  id: string;
  q: string;
  opts: string[];
  a: number;
  why: string;
}

/** 전술판 칩 */
export interface Chip {
  id: string;
  label: string;
}
