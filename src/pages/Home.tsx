import { Link, useNavigate } from 'react-router-dom';
import { MODULE, MODULES, moduleCount } from '../content/registry';
import { dayKey, openWrong, streakOf } from '../lib/progress/model';
import { allDays, latest } from '../lib/progress/summary';
import { syncText, useLearn } from '../lib/progress/useProgress';
import ResumeToast from '../components/ResumeToast';

export default function Home() {
  const { progress, account, sync } = useLearn();
  const nav = useNavigate();
  const days = allDays(progress);
  const recent = latest(progress);
  const goRecent = () => recent && nav(`${MODULE[recent.m].path}/${encodeURIComponent(recent.last.id)}`);

  return (
    <>
      <header className="band top">
        <div className="in">
          <div>
            <h1>에스라 축구 학습</h1>
            <p>FIFA 축구 언어, 경기 규칙 2026/27, 8인제 규칙을 전술판 그림과 퀴즈로 익힙니다. 카드를 누르면 학습함으로 기록됩니다.</p>
          </div>
          <div className="stats">
            <div><b>{days[dayKey()] ?? 0}</b>오늘 학습</div>
            <div><b>{streakOf(days)}일</b>연속 학습</div>
          </div>
        </div>
      </header>

      <main className="page">
        {recent ? (
          <button type="button" className="btn main resume" onClick={goRecent}>
            이어보기 · {MODULE[recent.m].tab}: {recent.last.title}
          </button>
        ) : (
          <p className="muted">아래 모듈 하나를 골라 시작해 보세요.</p>
        )}

        <div className="mods">
          {MODULES.map((m) => {
            const p = progress[m.key];
            const [d, n, pct] = moduleCount(m.key, p.done);
            const w = openWrong(p).length;
            return (
              <Link key={m.key} to={m.path} className="mod">
                <div className="mod-h">
                  <h2>{m.title}</h2>
                  <span className="pct">{pct}%</span>
                </div>
                <p>{m.desc}</p>
                <div className="pbar"><i style={{ width: pct + '%' }} /></div>
                <div className="mod-f">
                  <span>{d} / {n} 학습</span>
                  <span>퀴즈 {p.quiz.n ? Math.round((p.quiz.ok / p.quiz.n) * 100) + '%' : '-'}</span>
                  {w > 0 && <span>오답 {w}</span>}
                </div>
              </Link>
            );
          })}
        </div>

        <p className="psync">
          {syncText(sync, account?.email)} {!account && <Link to="/login">로그인하기</Link>}
        </p>
      </main>

      <ResumeToast scope="home" last={recent?.last ?? null} label={recent ? MODULE[recent.m].tab : undefined} onGo={goRecent} />
    </>
  );
}
