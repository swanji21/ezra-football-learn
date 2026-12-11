import { Link } from 'react-router-dom';

const MODULES = [
  { to: '/fifa', title: 'FIFA 축구 언어 사전', desc: 'FIFA Football Language·EFI 지표 용어' },
  { to: '/laws', title: '축구 경기 규칙 2026/27', desc: 'IFAB 17개 조항과 2026/27 변경' },
  { to: '/8v8', title: '8인제 축구 가이드', desc: 'KFA 8인제 규칙과 초등리그 운영' },
];

export default function Home() {
  return (
    <>
      <header className="band top"><div className="in"><div>
        <h1>에스라 축구 학습</h1>
        <p>용어·규칙·8인제를 전술판 그림과 퀴즈로 익힙니다.</p>
      </div></div></header>
      <main className="page">
        <div className="cards">
          {MODULES.map((m) => (
            <Link key={m.to} to={m.to} className="card" style={{ textDecoration: 'none' }}>
              <div className="h"><b>{m.title}</b></div>
              <p>{m.desc}</p>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
