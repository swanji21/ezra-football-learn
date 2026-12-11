import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { BoardItem } from '../components/Board';
import { smooth } from '../components/Tools';

/** 문자열들 중 하나라도 검색어를 포함하는지(원본처럼 카드 전체 글자 기준) */
export const matches = (q: string, ...parts: (string | number | undefined | string[])[]) =>
  !q || parts.flat().join(' ').toLowerCase().includes(q);

/**
 * 모듈 화면 공통 상태: 전술판에 그린 항목, 강조된 카드, 검색어, 딥링크(/fifa/:itemId).
 * items: 전술판에 그릴 수 있는 항목(id → 제목·설명·그림 키)
 */
export function useModuleView(items: Record<string, BoardItem>, first: string) {
  const [sel, setSel] = useState(first);
  const [on, setOn] = useState<string | null>(first);
  const [query, setQuery] = useState('');
  const boardRef = useRef<HTMLElement>(null);
  const { itemId } = useParams();

  /** 그림이 있으면 전술판에 그린다. 폰(960px 이하)에서 scroll 이면 전술판으로 스크롤 */
  const show = useCallback(
    (id: string, scroll = false) => {
      if (!items[id]?.dg) return false;
      setSel(id);
      setOn(id);
      if (scroll && window.innerWidth <= 960) boardRef.current?.scrollIntoView({ behavior: smooth(), block: 'start' });
      return true;
    },
    [items],
  );

  /** 카드로 이동: 검색을 풀고, 그림을 그리고, 카드를 화면 가운데로 */
  const go = useCallback(
    (id: string) => {
      setQuery('');
      show(id);
      setOn(id);
      requestAnimationFrame(() =>
        requestAnimationFrame(() =>
          document.querySelector(`.card[data-id="${CSS.escape(id)}"]`)?.scrollIntoView({ behavior: smooth(), block: 'center' }),
        ),
      );
    },
    [show],
  );

  useEffect(() => {
    if (itemId) go(itemId);
  }, [itemId, go]);

  return { sel, item: items[sel], on, query, setQuery, q: query.trim().toLowerCase(), show, go, boardRef };
}
