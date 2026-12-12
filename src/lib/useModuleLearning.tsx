import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import type { ModuleKey } from '../content/types';
import { ITEMS } from '../content/registry';
import { questionById } from '../content/registry';
import { answerText, type QQuestion } from '../components/Quiz';
import { answerQuiz, markLearned } from './progress/store';
import { openWrong } from './progress/model';
import { useModuleProgress } from './progress/useProgress';
import { shuffle } from './quiz';
import { smooth } from '../components/Tools';

interface View {
  tap: (id: string) => void;
}

/**
 * 모듈 화면의 학습 기록 연결:
 * 카드 누름 → 학습함·이어보기 지점 / 퀴즈 → 통계·오답 노트 / 오답만 다시 풀기
 */
export function useModuleLearning(m: ModuleKey, v: View, makeNormal: () => QQuestion | null) {
  const p = useModuleProgress(m);
  const titles = useMemo(() => Object.fromEntries(ITEMS[m].map((i) => [i.id, i.title])), [m]);

  const onCard = useCallback(
    (id: string) => {
      const card = document.querySelector(`.card[data-id="${CSS.escape(id)}"]`);
      const top = card?.getBoundingClientRect().top ?? 0;
      flushSync(() => {
        v.tap(id);
        markLearned(m, id, titles[id] ?? id);
      });
      if (!card) return;
      // 위쪽 학습 현황의 높이가 바뀌어도 누른 카드는 화면의 제자리에 둔다
      const moved = card.getBoundingClientRect().top - top;
      if (Math.abs(moved) > 1) window.scrollBy({ top: moved, behavior: 'instant' });
      // 펼친 그림이 화면 아래로 잘릴 때만 보일 만큼 올린다
      // (위의 제자리 맞춤이 끝난 다음 프레임에 해야 부드러운 스크롤이 취소되지 않는다)
      requestAnimationFrame(() =>
        requestAnimationFrame(() => card.querySelector('.card-pitch')?.scrollIntoView({ behavior: smooth(), block: 'nearest' })),
      );
    },
    [m, v, titles],
  );

  /* ---------- 퀴즈 · 오답 다시 풀기 ---------- */
  const [review, setReview] = useState(false);
  const [round, setRound] = useState(0);
  const queue = useRef<string[]>([]);
  const wrongNow = openWrong(p);

  const startReview = useCallback(() => {
    queue.current = shuffle(openWrong(p).map(([id]) => id));
    setReview(true);
    setRound((r) => r + 1);
    requestAnimationFrame(() => document.getElementById('quiz')?.scrollIntoView({ behavior: smooth(), block: 'start' }));
  }, [p]);
  const stopReview = () => {
    setReview(false);
    setRound((r) => r + 1);
  };

  // /me 의 [다시 풀기]에서 넘어온 경우
  const loc = useLocation();
  const nav = useNavigate();
  useEffect(() => {
    if ((loc.state as { review?: boolean } | null)?.review) {
      startReview();
      nav(loc.pathname, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.state]);

  const makeReview = useCallback(() => {
    while (queue.current.length) {
      const q = questionById(m, queue.current.pop()!);
      if (q) return q;
    }
    return null;
  }, [m]);

  const onAnswer = useCallback((q: QQuestion, _picked: string, ok: boolean) => answerQuiz(m, q.id, ok, answerText(q), q.why ?? ''), [m]);

  const quiz = {
    key: (review ? 'review' : 'all') + round,
    make: review ? makeReview : makeNormal,
    onAnswer,
    mode: review ? `오답 다시 풀기 · 오답 노트에 남은 문제 ${wrongNow.length}개 (맞히면 빠집니다)` : undefined,
    endText: wrongNow.length ? '이번 오답 문제를 한 바퀴 다 풀었습니다. 아직 남은 문제는 다시 풀기로 한 번 더 풀어 보세요.' : '오답 노트의 문제를 모두 맞혔습니다!',
    extra: review ? (
      <>
        {wrongNow.length > 0 && <button type="button" className="ghost" onClick={startReview}>다시 한 바퀴</button>}
        <button type="button" className="ghost" onClick={stopReview}>전체 문제로</button>
      </>
    ) : wrongNow.length ? (
      <button type="button" className="ghost" onClick={startReview}>오답만 다시 풀기 {wrongNow.length}</button>
    ) : null,
  };

  return { p, onCard, quiz, startReview, wrongCount: wrongNow.length };
}
