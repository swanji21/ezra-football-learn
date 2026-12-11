// 학습 기록 한 모듈 분량의 모양과 순수 함수들(저장·네트워크 없음, 테스트 가능).
// Firestore: users/{uid}/progress/{module} 에 같은 모양으로 저장한다.

export interface Last {
  id: string;
  title: string;
  t: number;
}
export interface QuizStats {
  n: number;
  ok: number;
  streak: number;
  best: number;
}
export interface WrongEntry {
  /** 정답 보기 글 */
  a: string;
  why: string;
  t: number;
  /** 나중에 맞혀서 오답 노트에서 빠짐 */
  fixed?: boolean;
}
export interface Progress {
  /** 학습한 항목 id → 처음 학습한 시각 */
  done: Record<string, number>;
  /** 이어보기 지점 */
  last: Last | null;
  quiz: QuizStats;
  /** 문항 id → 오답 */
  wrong: Record<string, WrongEntry>;
  /** 'YYYY-MM-DD' → 그날 학습량(새로 학습한 항목 + 푼 문제) */
  days: Record<string, number>;
  /** 마지막으로 바뀐 시각 */
  t: number;
  /** [기록 초기화] 시각. 병합할 때 이보다 오래된 기록은 버린다 */
  resetAt: number;
}

export const blank = (): Progress => ({ done: {}, last: null, quiz: { n: 0, ok: 0, streak: 0, best: 0 }, wrong: {}, days: {}, t: 0, resetAt: 0 });

const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : 0);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** 저장소에서 읽은 값을 안전한 Progress 로 (빠진 칸·잘못된 값 정리) */
export function normalize(raw: unknown): Progress {
  const r = obj(raw);
  const p = blank();
  for (const [k, v] of Object.entries(obj(r.done))) if (num(v)) p.done[k] = num(v);
  const l = obj(r.last);
  if (typeof l.id === 'string' && l.id) p.last = { id: l.id, title: String(l.title ?? ''), t: num(l.t) };
  const q = obj(r.quiz);
  p.quiz = { n: num(q.n), ok: num(q.ok), streak: num(q.streak), best: num(q.best) };
  for (const [k, v] of Object.entries(obj(r.wrong))) {
    const w = obj(v);
    p.wrong[k] = { a: String(w.a ?? ''), why: String(w.why ?? ''), t: num(w.t), ...(w.fixed ? { fixed: true } : {}) };
  }
  for (const [k, v] of Object.entries(obj(r.days))) if (/^\d{4}-\d{2}-\d{2}$/.test(k) && num(v) > 0) p.days[k] = num(v);
  p.t = num(r.t);
  p.resetAt = num(r.resetAt);
  return p;
}

export const dayKey = (d: Date = new Date()) =>
  d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

/** 초기화 시각 r 이전의 기록을 버린다(초기화를 모르는 다른 기기의 기록이 되살아나지 않게) */
function prune(p: Progress, r: number): Progress {
  const day = dayKey(new Date(r));
  const keep = <T,>(o: Record<string, T>, ok: (v: T, k: string) => boolean) => Object.fromEntries(Object.entries(o).filter(([k, v]) => ok(v, k)));
  return {
    done: keep(p.done, (t) => t >= r),
    last: p.last && p.last.t >= r ? p.last : null,
    quiz: blank().quiz,
    wrong: keep(p.wrong, (w) => w.t >= r),
    days: keep(p.days, (_, k) => k >= day),
    t: p.t,
    resetAt: r,
  };
}

/**
 * 두 기록 합치기(기기 ↔ 계정, 기기 ↔ 기기). 요청서 6장 규칙:
 * done·days 합치기(날짜별 큰 쪽) / last 더 최근 / quiz 문제 수 많은 쪽 / wrong 항목별 더 최근
 */
export function merge(a: Progress, b: Progress): Progress {
  const r = Math.max(a.resetAt, b.resetAt);
  if (a.resetAt < r) a = prune(a, r);
  if (b.resetAt < r) b = prune(b, r);
  const m = blank();
  m.done = { ...b.done, ...a.done };
  for (const k in b.done) if (a.done[k]) m.done[k] = Math.min(a.done[k], b.done[k]);
  m.last = [a.last, b.last].filter((x): x is Last => !!x).sort((x, y) => y.t - x.t)[0] ?? null;
  m.quiz = a.quiz.n >= b.quiz.n ? { ...a.quiz } : { ...b.quiz };
  m.wrong = { ...a.wrong };
  for (const k in b.wrong) if (!m.wrong[k] || b.wrong[k].t > m.wrong[k].t) m.wrong[k] = b.wrong[k];
  m.days = { ...a.days };
  for (const k in b.days) m.days[k] = Math.max(m.days[k] ?? 0, b.days[k]);
  m.t = Math.max(a.t, b.t);
  m.resetAt = r;
  return m;
}

const bump = (p: Progress, now: number) => {
  const k = dayKey(new Date(now));
  p.days = { ...p.days, [k]: (p.days[k] ?? 0) + 1 };
};

/** 카드를 눌렀을 때: 학습함 표시 + 이어보기 지점 */
export function markItem(p: Progress, id: string, title: string, now = Date.now()): Progress {
  const n: Progress = { ...p, t: now, last: { id, title, t: now } };
  if (!p.done[id]) {
    n.done = { ...p.done, [id]: now };
    bump(n, now);
  }
  return n;
}

/** 퀴즈 한 문제를 풀었을 때 */
export function recordAnswer(p: Progress, qid: string, ok: boolean, answer: string, why: string, now = Date.now()): Progress {
  const n: Progress = { ...p, t: now, quiz: { ...p.quiz, n: p.quiz.n + 1 }, wrong: { ...p.wrong } };
  bump(n, now);
  if (ok) {
    n.quiz.ok++;
    n.quiz.streak++;
    n.quiz.best = Math.max(n.quiz.best, n.quiz.streak);
    if (n.wrong[qid]) n.wrong[qid] = { ...n.wrong[qid], fixed: true, t: now };
  } else {
    n.quiz.streak = 0;
    n.wrong[qid] = { a: answer, why, t: now };
  }
  return n;
}

/** [기록 초기화] */
export const resetProgress = (now = Date.now()): Progress => ({ ...blank(), t: now, resetAt: now });

/** 오늘(오늘 기록이 없으면 어제)부터 거꾸로 이어진 학습일 수 */
export function streakOf(days: Record<string, number>, now = new Date()): number {
  const d = new Date(now);
  if (!days[dayKey(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days[dayKey(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** 아직 못 맞힌 오답, 최근 순 */
export const openWrong = (p: Progress) =>
  Object.entries(p.wrong)
    .filter(([, w]) => !w.fixed)
    .sort((x, y) => y[1].t - x[1].t);

/** 키 순서와 무관한 비교용 문자열 */
export function stable(v: unknown): string {
  if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
  if (v && typeof v === 'object')
    return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + stable((v as Record<string, unknown>)[k])).join(',') + '}';
  return JSON.stringify(v ?? null);
}
export const same = (a: Progress, b: Progress) => stable(a) === stable(b);
