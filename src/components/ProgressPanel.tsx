import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ModuleKey } from '../content/types';
import { ITEMS, hasItem, moduleCount, questionById } from '../content/registry';
import { dayKey, openWrong, streakOf } from '../lib/progress/model';
import { resetModule } from '../lib/progress/store';
import { syncText, useLearn } from '../lib/progress/useProgress';

interface Props {
  m: ModuleKey;
  /** 카드로 이동 */
  go: (id: string) => void;
  onReview: () => void;
}

/** 각 모듈 상단 '나의 학습 현황' */
export default function ProgressPanel({ m, go, onReview }: Props) {
  const { progress, account, sync } = useLearn();
  const p = progress[m];
  const [d, n, pct] = moduleCount(m, p.done);
  const wrong = openWrong(p);
  const [openW, setOpenW] = useState(false);
  const [arm, setArm] = useState(false);
  const [allDone, setAllDone] = useState(false);

  useEffect(() => {
    if (!arm) return;
    const t = setTimeout(() => setArm(false), 4000);
    return () => clearTimeout(t);
  }, [arm]);

  const next = () => {
    const it = ITEMS[m].find((i) => !p.done[i.id]);
    if (it) go(it.id);
    else setAllDone(true);
  };
  const reset = () => {
    if (!arm) return setArm(true);
    setArm(false);
    resetModule(m);
  };

  return (
    <div className="prog">
      <div className="row1">
        <h3>나의 학습 현황</h3>
        <span className="pct">{pct}%</span>
      </div>
      <div className="pbar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="진도율">
        <i style={{ width: pct + '%' }} />
      </div>
      <div className="pstats">
        <div><b>{d} / {n}</b>학습한 항목</div>
        <div><b>{p.days[dayKey()] ?? 0}개</b>오늘 학습</div>
        <div><b>{streakOf(p.days)}일</b>연속 학습</div>
        <div><b>{p.quiz.n ? `${Math.round((p.quiz.ok / p.quiz.n) * 100)}% (${p.quiz.ok}/${p.quiz.n})` : '-'}</b>퀴즈 정답률</div>
      </div>
      <div className="pbtns">
        {p.last && hasItem(m, p.last.id) && (
          <button type="button" className="main" onClick={() => go(p.last!.id)}>이어보기: {p.last.title}</button>
        )}
        <button type="button" onClick={next}>{allDone ? '모두 학습했습니다' : '안 본 항목으로'}</button>
        <button type="button" aria-expanded={openW} onClick={() => setOpenW((o) => !o)}>오답 노트 {wrong.length}</button>
        <button type="button" onClick={reset}>{arm ? '한 번 더 누르면 초기화' : '기록 초기화'}</button>
      </div>
      {openW && (
        <div className="wrong">
          {wrong.length ? (
            <>
              <ol>
                {wrong.map(([id, w]) => (
                  <li key={id}>
                    {questionById(m, id)?.prompt ?? '(지금은 없는 문제)'}
                    <small>정답: {w.a}{w.why ? ' · ' + w.why : ''}</small>
                  </li>
                ))}
              </ol>
              <button type="button" className="btn main" onClick={onReview}>오답만 다시 풀기</button>
            </>
          ) : (
            <p className="muted">틀린 문제가 없습니다. 퀴즈에서 틀린 문제가 여기에 모입니다.</p>
          )}
        </div>
      )}
      <div className="psync">
        {syncText(sync, account?.email)}
        {p.t ? ' · 마지막 학습 ' + new Date(p.t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''}
        {!account && <> · <Link to="/login">로그인</Link></>}
      </div>
    </div>
  );
}
