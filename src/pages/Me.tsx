import { Link, useNavigate } from 'react-router-dom';
import { MODULES, moduleCount, questionById } from '../content/registry';
import { dayKey, openWrong, streakOf } from '../lib/progress/model';
import { allDays } from '../lib/progress/summary';
import { syncText, useLearn } from '../lib/progress/useProgress';
import { signOut } from '../lib/auth';
import { firebaseReady } from '../lib/firebase';

const WEEKS = 6;
const WD = ['일', '월', '화', '수', '목', '금', '토'];

/** 최근 6주 학습 달력(일~토) */
function Calendar({ days }: { days: Record<string, number> }) {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - today.getDay() - (WEEKS - 1) * 7);
  const cells: { k: string; n: number; future: boolean; d: Date }[] = [];
  for (let i = 0; i < WEEKS * 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const k = dayKey(d);
    cells.push({ k, n: days[k] ?? 0, future: d > today, d });
  }
  const lv = (n: number) => (n === 0 ? 0 : n < 3 ? 1 : n < 8 ? 2 : 3);
  return (
    <div className="cal" role="grid" aria-label="최근 6주 학습 달력">
      {WD.map((w) => <span key={w} className="wd">{w}</span>)}
      {cells.map((c) => (
        <span
          key={c.k}
          className={`day l${lv(c.n)}${c.future ? ' future' : ''}${c.k === dayKey() ? ' today' : ''}`}
          title={`${c.d.getMonth() + 1}월 ${c.d.getDate()}일 · ${c.n}개`}
          aria-label={`${c.d.getMonth() + 1}월 ${c.d.getDate()}일 ${c.n}개`}
        >
          {c.d.getDate()}
        </span>
      ))}
    </div>
  );
}

export default function Me() {
  const { progress, account, sync } = useLearn();
  const nav = useNavigate();
  const days = allDays(progress);
  const totalDone = MODULES.reduce((s, m) => s + moduleCount(m.key, progress[m.key].done)[0], 0);
  const quizN = MODULES.reduce((s, m) => s + progress[m.key].quiz.n, 0);
  const quizOk = MODULES.reduce((s, m) => s + progress[m.key].quiz.ok, 0);

  return (
    <>
      <header className="band top">
        <div className="in">
          <div>
            <h1>내 학습 현황</h1>
            <p>{account ? `${account.name ?? account.email ?? ''} 님의 학습 기록입니다.` : '이 기기에 저장된 학습 기록입니다.'}</p>
          </div>
          <div className="stats">
            <div><b>{streakOf(days)}일</b>연속 학습</div>
            <div><b>{days[dayKey()] ?? 0}</b>오늘 학습</div>
            <div><b>{totalDone}</b>학습한 항목</div>
            <div><b>{quizN ? Math.round((quizOk / quizN) * 100) + '%' : '-'}</b>퀴즈 정답률</div>
          </div>
        </div>
      </header>

      <main className="page me">
        <section className="prog">
          <div className="row1"><h3>계정</h3></div>
          <p className="psync">{syncText(sync, account?.email)}</p>
          <div className="pbtns">
            {account ? (
              <button type="button" onClick={() => signOut()}>로그아웃</button>
            ) : firebaseReady ? (
              <Link className="btn main" to="/login">로그인 · 가입</Link>
            ) : null}
          </div>
        </section>

        <section className="prog">
          <div className="row1"><h3>학습 달력</h3><span className="muted">최근 {WEEKS}주</span></div>
          <Calendar days={days} />
        </section>

        {MODULES.map((m) => {
          const p = progress[m.key];
          const [d, n, pct] = moduleCount(m.key, p.done);
          const wrong = openWrong(p);
          return (
            <section className="prog" key={m.key}>
              <div className="row1">
                <h3>{m.title}</h3>
                <span className="pct">{pct}%</span>
              </div>
              <div className="pbar"><i style={{ width: pct + '%' }} /></div>
              <div className="pstats">
                <div><b>{d} / {n}</b>학습한 항목</div>
                <div><b>{p.quiz.n ? `${Math.round((p.quiz.ok / p.quiz.n) * 100)}%` : '-'}</b>퀴즈 정답률{p.quiz.n ? ` (${p.quiz.ok}/${p.quiz.n})` : ''}</div>
                <div><b>{p.quiz.best}</b>최고 연속 정답</div>
                <div><b>{wrong.length}</b>오답 노트</div>
              </div>
              <div className="pbtns">
                <button type="button" className="main" onClick={() => nav(p.last ? `${m.path}/${encodeURIComponent(p.last.id)}` : m.path)}>
                  {p.last ? `이어보기: ${p.last.title}` : '시작하기'}
                </button>
                {wrong.length > 0 && (
                  <button type="button" onClick={() => nav(m.path, { state: { review: true } })}>오답 다시 풀기</button>
                )}
              </div>
              {wrong.length > 0 && (
                <details className="wrong">
                  <summary>오답 노트 보기</summary>
                  <ol>
                    {wrong.map(([id, w]) => (
                      <li key={id}>
                        {questionById(m.key, id)?.prompt ?? '(지금은 없는 문제)'}
                        <small>정답: {w.a}{w.why ? ' · ' + w.why : ''}</small>
                      </li>
                    ))}
                  </ol>
                </details>
              )}
            </section>
          );
        })}
      </main>
    </>
  );
}
