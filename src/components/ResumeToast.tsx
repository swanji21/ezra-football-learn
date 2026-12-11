import { useEffect, useState } from 'react';
import type { Last } from '../lib/progress/model';

/** 앱을 연 시각. 이보다 앞선 학습만 '지난번 학습'으로 알린다(방금 누른 카드는 알리지 않음). */
const OPENED = Date.now();

/**
 * 하단 알림 "지난번 학습: ○○ [이어보기] [닫기]". 화면(scope)마다 앱 실행당 한 번.
 * 계정 기록이 늦게 도착해도 그때 띄운다.
 */
export default function ResumeToast({ scope, last, label, onGo }: { scope: string; last: Last | null; label?: string; onGo: () => void }) {
  const key = 'ezra-toast:' + scope;
  const [shown, setShown] = useState(() => sessionStorage.getItem(key) === '1');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (shown || !last || last.t >= OPENED) return;
    sessionStorage.setItem(key, '1');
    setShown(true);
    setOpen(true);
  }, [shown, last, key]);

  if (!open || !last) return null;
  return (
    <div className="toast" role="status">
      <span>지난번 학습: {label ? label + ' · ' : ''}{last.title}</span>
      <button type="button" className="go" onClick={() => { setOpen(false); onGo(); }}>이어보기</button>
      <button type="button" className="x" onClick={() => setOpen(false)}>닫기</button>
    </div>
  );
}
