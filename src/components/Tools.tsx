import type { MouseEvent } from 'react';

interface Props {
  query: string;
  onQuery: (v: string) => void;
  placeholder: string;
  label: string;
  /** 분류 탭: [섹션 id, 이름] */
  nav: [string, string][];
}

const smooth = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

/** 검색 + 분류 탭 (스크롤해도 위에 붙어 있음) */
export default function Tools({ query, onQuery, placeholder, label, nav }: Props) {
  const jump = (e: MouseEvent, id: string) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: smooth(), block: 'start' });
  };
  return (
    <div className="tools">
      <input type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder={placeholder} aria-label={label} />
      <nav className="nav" aria-label="분류">
        {nav.map(([id, name]) => (
          <a key={id} href={'#' + id} onClick={(e) => jump(e, id)}>
            {name}
          </a>
        ))}
      </nav>
    </div>
  );
}

export { smooth };
