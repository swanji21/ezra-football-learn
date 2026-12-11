import type { QQuestion } from '../components/Quiz';
import type { FifaTerm, QuizItem } from '../content/types';
import { FIFA_QUIZ_EXCLUDE, FIFA_TERMS } from '../content/fifa';

export const shuffle = <T,>(a: readonly T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

/** 정해진 보기 퀴즈(경기 규칙·8인제) → 퀴즈 화면 문항. 보기 key 는 보기 번호 */
export const fixedQuestion = (x: QuizItem): QQuestion => ({
  id: x.id,
  prompt: x.q,
  options: x.opts.map((o, i) => ({ key: String(i), label: o })),
  answer: String(x.a),
  why: x.why,
});

/* ---------- FIFA: 정의를 보고 용어 맞히기 (문항 id = 'q-' + 용어 id) ---------- */
export const FIFA_POOL = FIFA_TERMS.filter((t) => !t.nameOnly && !FIFA_QUIZ_EXCLUDE.includes(t.id));
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** 정의에서 용어 이름을 ○○로 가린 문제 글 */
export const fifaPrompt = (t: FifaTerm) => t.def.replace(new RegExp(esc(t.ko.split(' ')[0]), 'g'), '○○');

/** 오답 보기는 같은 분류에서 고른다(원본 규칙) */
export function fifaQuestion(cur: FifaTerm): QQuestion {
  const same = FIFA_POOL.filter((t) => t !== cur && t.cat === cur.cat && t.ko !== cur.ko);
  const others = shuffle(same.length >= 3 ? same : FIFA_POOL.filter((t) => t !== cur)).slice(0, 3);
  return {
    id: 'q-' + cur.id,
    prompt: fifaPrompt(cur),
    options: shuffle([cur, ...others]).map((t) => ({ key: t.id, label: t.ko, sub: t.en })),
    answer: cur.id,
  };
}
export const randomFifaQuestion = () => fifaQuestion(FIFA_POOL[Math.floor(Math.random() * FIFA_POOL.length)]);
