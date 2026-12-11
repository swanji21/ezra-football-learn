import { useState } from 'react';

export interface QOption {
  key: string;
  label: string;
  /** 보기 옆 작은 글씨(FIFA 영문 이름) */
  sub?: string;
}
export interface QQuestion {
  /** 학습 기록·오답 노트에 쓰는 문항 id */
  id: string;
  prompt: string;
  options: QOption[];
  answer: string;
  why?: string;
}

interface Props {
  title: string;
  nextLabel: string;
  /** 다음 문제 만들기 */
  make: () => QQuestion;
  /** 정답 해설 칸을 보일지(경기 규칙·8인제) */
  showWhy?: boolean;
  onAnswer?: (q: QQuestion, picked: string, ok: boolean) => void;
}

/** 퀴즈 띠. 보기를 하나 고르면 정답·오답을 표시하고, [다음]으로 새 문제를 낸다. */
export default function Quiz({ title, nextLabel, make, showWhy, onAnswer }: Props) {
  const [cur, setCur] = useState<QQuestion>(make);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ n: 0, ok: 0 });

  const pick = (key: string) => {
    if (picked !== null) return;
    const ok = key === cur.answer;
    setPicked(key);
    setScore((s) => ({ n: s.n + 1, ok: s.ok + (ok ? 1 : 0) }));
    onAnswer?.(cur, key, ok);
  };
  const next = () => {
    setCur(make());
    setPicked(null);
  };

  return (
    <section className="band quiz" id="quiz">
      <div className="in">
        <h2>{title}</h2>
        <div className="qdef" aria-live="polite">{cur.prompt}</div>
        <div className="opts">
          {cur.options.map((o) => (
            <button
              key={o.key}
              type="button"
              className={picked !== null ? (o.key === cur.answer ? 'ok' : o.key === picked ? 'no' : '') : ''}
              onClick={() => pick(o.key)}
            >
              {o.label}
              {o.sub && <> <small>{o.sub}</small></>}
            </button>
          ))}
        </div>
        {showWhy && (
          <div className="why" aria-live="polite">
            {picked !== null ? (picked === cur.answer ? '정답! ' : '오답. ') + (cur.why ?? '') : ''}
          </div>
        )}
        <div className="qbar">
          <button type="button" onClick={next}>{nextLabel}</button>
          <span>{score.ok} / {score.n} 정답</span>
        </div>
      </div>
    </section>
  );
}

export const shuffle = <T,>(a: readonly T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};
