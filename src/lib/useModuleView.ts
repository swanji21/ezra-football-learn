import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useParams } from 'react-router-dom';
import type { BoardItem } from '../components/Board';
import { smooth } from '../components/Tools';

/** 문자열들 중 하나라도 검색어를 포함하는지(원본처럼 카드 전체 글자 기준) */
export const matches = (q: string, ...parts: (string | number | undefined | string[])[]) =>
  !q || parts.flat().join(' ').toLowerCase().includes(q);

// 전술판이 목록 위에 놓이는 폭(global.css 의 960px 과 같게)
const mq = window.matchMedia('(max-width:960px)');
const onMq = (f: () => void) => {
  mq.addEventListener('change', f);
  return () => mq.removeEventListener('change', f);
};

/**
 * 모듈 화면 공통 상태: 전술판에 그린 항목, 강조된 카드, 검색어, 딥링크(/fifa/:itemId).
 * items: 전술판에 그릴 수 있는 항목(id → 제목·설명·그림 키)
 */
export function useModuleView(items: Record<string, BoardItem>, first: string) {
  const [sel, setSel] = useState(first);
  const [on, setOn] = useState<string | null>(first);
  const [query, setQuery] = useState('');
  const narrow = useSyncExternalStore(onMq, () => mq.matches);
  /** 폰에서 그림을 펼쳐 둔 카드들 */
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  const boardRef = useRef<HTMLElement>(null);
  const { itemId } = useParams();

  /** 그림이 있으면 전술판에 그린다 */
  const show = useCallback(
    (id: string) => {
      if (!items[id]?.dg) return false;
      setSel(id);
      setOn(id);
      return true;
    },
    [items],
  );

  /** 카드를 누름: 폰에서는 그 자리에서 그림을 펼치거나 접고, 노트북에서는 왼쪽 전술판에 그린다 */
  const tap = useCallback(
    (id: string) => {
      if (!narrow) return void show(id);
      if (!items[id]?.dg) return;
      setOn(id);
      setOpened((s) => {
        const n = new Set(s);
        if (!n.delete(id)) n.add(id);
        return n;
      });
    },
    [items, narrow, show],
  );

  /** 카드로 이동: 검색을 풀고, 그림을 그리고, 카드를 화면 가운데로 */
  const go = useCallback(
    (id: string) => {
      setQuery('');
      show(id);
      setOn(id);
      if (items[id]?.dg) setOpened((s) => new Set(s).add(id));
      requestAnimationFrame(() =>
        requestAnimationFrame(() =>
          document.querySelector(`.card[data-id="${CSS.escape(id)}"]`)?.scrollIntoView({ behavior: smooth(), block: 'center' }),
        ),
      );
    },
    [items, show],
  );

  useEffect(() => {
    if (itemId) go(itemId);
  }, [itemId, go]);

  return { sel, item: items[sel], on, query, setQuery, q: query.trim().toLowerCase(), show, tap, go, narrow, opened, boardRef };
}
