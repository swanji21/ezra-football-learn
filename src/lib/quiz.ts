import type { QQuestion } from '../components/Quiz';
import type { QuizItem } from '../content/types';

/** 정해진 보기 퀴즈(경기 규칙·8인제) → 퀴즈 화면 문항. 보기 key 는 보기 번호 */
export const fixedQuestion = (x: QuizItem): QQuestion => ({
  id: x.id,
  prompt: x.q,
  options: x.opts.map((o, i) => ({ key: String(i), label: o })),
  answer: String(x.a),
  why: x.why,
});
