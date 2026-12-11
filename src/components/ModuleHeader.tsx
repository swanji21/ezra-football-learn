import type { ReactNode } from 'react';

/** 모듈 상단 띠: 제목·소개 + 오른쪽 숫자 */
export default function ModuleHeader({ title, intro, stats }: { title: string; intro: ReactNode; stats: [ReactNode, string][] }) {
  return (
    <header className="band top">
      <div className="in">
        <div>
          <h1>{title}</h1>
          <p>{intro}</p>
        </div>
        <div className="stats">
          {stats.map(([n, label]) => (
            <div key={label}>
              <b>{n}</b>
              {label}
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}
