import { useState, type ReactNode } from 'react';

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
  /** 제목 아래 작은 안내(예: 오답 다시 풀기 중) */
  mode?: ReactNode;
  nextLabel: string;
  /** 다음 문제 만들기. null 이면 더 낼 문제가 없음 */
  make: () => QQuestion | null;
  /** 문제가 없을 때 안내 */
  endText?: string;
  /** 정답 해설 칸을 보일지(경기 규칙·8인제) */
  showWhy?: boolean;
  onAnswer?: (q: QQuestion, picked: string, ok: boolean) => void;
  /** [다음] 옆 버튼들 */
  extra?: ReactNode;
}

/** 퀴즈 띠. 보기를 하나 고르면 정답·오답을 표시하고, [다음]으로 새 문제를 낸다. */
export default function Quiz({ title, mode, nextLabel, make, endText, showWhy, onAnswer, extra }: Props) {
  const [cur, setCur] = useState<QQuestion | null>(make);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ n: 0, ok: 0 });

  const pick = (key: string) => {
    if (!cur || picked !== null) return;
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
        {mode && <div className="mode">{mode}</div>}
        {cur ? (
          <>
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
          </>
        ) : (
          <div className="qdef">{endText}</div>
        )}
        <div className="qbar">
          {cur && <button type="button" onClick={next}>{nextLabel}</button>}
          {extra}
          <span>{score.ok} / {score.n} 정답</span>
        </div>
      </div>
    </section>
  );
}

/** 정답 보기 글(오답 노트에 남긴다) */
export const answerText = (q: QQuestion) => {
  const o = q.options.find((x) => x.key === q.answer);
  return o ? o.label + (o.sub ? ` (${o.sub})` : '') : '';
};
