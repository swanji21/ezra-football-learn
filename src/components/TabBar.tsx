import { NavLink } from 'react-router-dom';

const I = {
  home: <path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  fifa: <><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" /><path d="M5 17a3 3 0 0 1 3-3h11" /></>,
  laws: <><rect x="6" y="3" width="8" height="12" rx="1.5" /><path d="M10 15v6M7 21h6" /><path d="M17 6l3 2-3 2" /></>,
  eight: <><rect x="3" y="5" width="18" height="14" rx="1.5" /><path d="M12 5v14" /><circle cx="12" cy="12" r="2.5" /></>,
  me: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
};

const TABS: [string, string, keyof typeof I][] = [
  ['/', '홈', 'home'],
  ['/fifa', 'FIFA 용어', 'fifa'],
  ['/laws', '경기 규칙', 'laws'],
  ['/8v8', '8인제', 'eight'],
  ['/me', '내 학습', 'me'],
];

export default function TabBar() {
  return (
    <nav className="tabbar" aria-label="주요 메뉴">
      {TABS.map(([to, label, icon]) => (
        <NavLink key={to} to={to} end={to === '/'}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {I[icon]}
          </svg>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
